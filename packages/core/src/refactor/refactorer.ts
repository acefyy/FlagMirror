import { Project, Node, SyntaxKind, SourceFile, CallExpression } from 'ts-morph';
import path from 'path';
import * as diff from 'diff';
import { RefactorResult, FileDiff, FlagAnalysisResult } from '../types';

export class CodeRefactorer {
  private project: Project;

  constructor() {
    this.project = new Project({
      skipAddingFilesFromTsConfig: true,
      compilerOptions: {
        allowJs: true,
        jsx: 2
      }
    });
  }

  /**
   * Refactor a specific feature flag across the codebase.
   */
  async refactorFlag(
    targetDir: string,
    flagAnalysis: FlagAnalysisResult,
    saveToDisk: boolean = false
  ): Promise<RefactorResult> {
    const flagName = flagAnalysis.flagName;
    const isShipped = flagAnalysis.category === 'SHIPPED';
    const isKilled = flagAnalysis.category === 'KILLED';

    if (!isShipped && !isKilled) {
      throw new Error(`Flag "${flagName}" has category "${flagAnalysis.category}" and cannot be automatically refactored.`);
    }

    const action = isShipped ? 'UNWRAP_ENABLED' : 'PURGE_DISABLED';
    const modifiedFiles: FileDiff[] = [];
    let removedImportsTotal = 0;

    // Load unique target files
    const filePaths = Array.from(new Set(flagAnalysis.codeOccurrences.map((o) => o.filePath)));

    for (const relPath of filePaths) {
      const absPath = path.resolve(relPath);
      // Fresh source file loading
      const sourceFile = this.project.addSourceFileAtPathIfExists(absPath) || this.project.createSourceFile(absPath, undefined, { overwrite: true });
      const originalText = sourceFile.getFullText();

      // Find all calls to this flag
      const callsToPrune = this.findFlagCalls(sourceFile, flagName);

      for (const call of callsToPrune) {
        this.transformCallSite(call, isShipped);
      }

      // Cleanup unused imports
      const removedImports = this.cleanupUnusedImports(sourceFile);
      removedImportsTotal += removedImports;

      const modifiedText = sourceFile.getFullText();

      if (originalText !== modifiedText) {
        const patch = diff.createPatch(relPath, originalText, modifiedText, 'original', 'refactored');
        modifiedFiles.push({
          filePath: relPath,
          original: originalText,
          modified: modifiedText,
          patch
        });

        if (saveToDisk) {
          sourceFile.saveSync();
        }
      }
    }

    return {
      flagName,
      action,
      modifiedFiles,
      removedImportsCount: removedImportsTotal
    };
  }

  private findFlagCalls(sourceFile: SourceFile, flagName: string): CallExpression[] {
    const results: CallExpression[] = [];
    const calls = sourceFile.getDescendantsOfKind(SyntaxKind.CallExpression);

    for (const call of calls) {
      const exprText = call.getExpression().getText();
      const isFlagsmith = 
        exprText.endsWith('.hasFeature') || 
        exprText.endsWith('.getFeatureValue') || 
        exprText === 'hasFeature' || 
        exprText === 'useFlag';

      if (!isFlagsmith) continue;

      const args = call.getArguments();
      if (args.length > 0 && Node.isStringLiteral(args[0]) && args[0].getLiteralValue() === flagName) {
        results.push(call);
      }
    }

    return results;
  }

  private transformCallSite(call: CallExpression, isShipped: boolean): void {
    if (call.wasForgotten()) return;

    // Check parent context
    let targetNode: Node = call;
    let inverted = false;

    // Check for logical NOT: !flagsmith.hasFeature(...)
    const parent = call.getParent();
    if (parent && Node.isPrefixUnaryExpression(parent) && parent.getOperatorToken() === SyntaxKind.ExclamationToken) {
      targetNode = parent;
      inverted = true;
    }

    // Determine effective truth value for this condition
    // For SHIPPED (enabled): normal is TRUE, inverted is FALSE
    // For KILLED (disabled): normal is FALSE, inverted is TRUE
    const evaluatesToTrue = isShipped ? !inverted : inverted;

    const conditionParent = targetNode.getParent();

    // 1. Ternary Conditional Expression: cond ? A : B
    if (conditionParent && Node.isConditionalExpression(conditionParent) && conditionParent.getCondition() === targetNode) {
      let whenTrue = conditionParent.getWhenTrue().getText().trim();
      let whenFalse = conditionParent.getWhenFalse().getText().trim();
      
      // Strip outer enclosing parentheses if present: ( <Component /> ) -> <Component />
      if (whenTrue.startsWith('(') && whenTrue.endsWith(')')) {
        whenTrue = whenTrue.slice(1, -1).trim();
      }
      if (whenFalse.startsWith('(') && whenFalse.endsWith(')')) {
        whenFalse = whenFalse.slice(1, -1).trim();
      }

      const replacement = evaluatesToTrue ? whenTrue : whenFalse;
      conditionParent.replaceWithText(replacement);
      return;
    }

    // 2. Binary Expression: cond && <Component />
    if (conditionParent && Node.isBinaryExpression(conditionParent) && conditionParent.getLeft() === targetNode && conditionParent.getOperatorToken().getKind() === SyntaxKind.AmpersandAmpersandToken) {
      if (evaluatesToTrue) {
        // Keep right side
        conditionParent.replaceWithText(conditionParent.getRight().getText());
      } else {
        // Dead code: remove expression or replace with null if in JSX
        const grandParent = conditionParent.getParent();
        if (grandParent && Node.isJsxExpression(grandParent)) {
          grandParent.replaceWithText('{null}');
        } else {
          conditionParent.replaceWithText('/* purged dead feature */');
        }
      }
      return;
    }

    // 3. If Statement
    if (conditionParent && Node.isIfStatement(conditionParent) && conditionParent.getExpression() === targetNode) {
      const thenStatement = conditionParent.getThenStatement();
      const elseStatement = conditionParent.getElseStatement();

      if (evaluatesToTrue) {
        // Unwrap Then statement
        const thenText = this.unwrapBlockText(thenStatement);
        conditionParent.replaceWithText(thenText);
      } else {
        // Replace with Else statement if exists, or remove entirely
        if (elseStatement) {
          const elseText = this.unwrapBlockText(elseStatement);
          conditionParent.replaceWithText(elseText);
        } else {
          conditionParent.remove();
        }
      }
      return;
    }

    // 4. Standalone Call or Assignment: const isFlag = flagsmith.hasFeature('...');
    call.replaceWithText(evaluatesToTrue ? 'true' : 'false');
  }

  private unwrapBlockText(node: Node): string {
    if (Node.isBlock(node)) {
      const statements = node.getStatements();
      return statements.map((s) => s.getText()).join('\n');
    }
    return node.getText();
  }

  private cleanupUnusedImports(sourceFile: SourceFile): number {
    let removedCount = 0;
    const importDeclarations = sourceFile.getImportDeclarations();

    for (const importDecl of importDeclarations) {
      const namedImports = [...importDecl.getNamedImports()];
      for (const namedImport of namedImports) {
        const nameNode = namedImport.getNameNode();
        if (Node.isIdentifier(nameNode)) {
          const importName = nameNode.getText();
          // Count occurrences in this file
          const identifiers = sourceFile.getDescendantsOfKind(SyntaxKind.Identifier)
            .filter((id) => id.getText() === importName);

          // If the only occurrence in this file is the import itself
          if (identifiers.length <= 1) {
            namedImport.remove();
            removedCount++;
          }
        }
      }

      // Check default import
      const defaultImport = importDecl.getDefaultImport();
      if (defaultImport && Node.isIdentifier(defaultImport)) {
        const defaultName = defaultImport.getText();
        const identifiers = sourceFile.getDescendantsOfKind(SyntaxKind.Identifier)
          .filter((id) => id.getText() === defaultName);

        if (identifiers.length <= 1) {
          importDecl.removeDefaultImport();
          removedCount++;
        }
      }

      // If import has no specifiers left, remove declaration entirely
      if (importDecl.getNamedImports().length === 0 && !importDecl.getDefaultImport() && !importDecl.getNamespaceImport()) {
        importDecl.remove();
      }
    }

    return removedCount;
  }
}
