import { Project, Node, SyntaxKind, CallExpression } from 'ts-morph';
import path from 'path';
import { CodeOccurrence } from '../types';

export class CodeScanner {
  private project: Project;

  constructor() {
    this.project = new Project({
      skipAddingFilesFromTsConfig: true,
      compilerOptions: {
        allowJs: true,
        jsx: 2 // React JSX
      }
    });
  }

  /**
   * Scan files in target directory for Flagsmith feature flag references.
   */
  async scanDirectory(targetDir: string, filePatterns: string[] = ['**/*.{ts,tsx,js,jsx}']): Promise<CodeOccurrence[]> {
    const occurrences: CodeOccurrence[] = [];
    
    // Normalize target directory
    const absTargetDir = path.resolve(targetDir);
    this.project.addSourceFilesAtPaths(
      filePatterns.map((pat) => path.join(absTargetDir, pat).replace(/\\/g, '/'))
    );

    const sourceFiles = this.project.getSourceFiles();

    for (const sourceFile of sourceFiles) {
      const filePath = path.relative(process.cwd(), sourceFile.getFilePath());

      // Find all call expressions like flagsmith.hasFeature("...") or hasFeature("...")
      const callExpressions = sourceFile.getDescendantsOfKind(SyntaxKind.CallExpression);

      for (const call of callExpressions) {
        const flagName = this.extractFlagNameFromCall(call);
        if (!flagName) continue;

        const parent = call.getParent();
        let kind: CodeOccurrence['kind'] = 'call-expression';

        if (Node.isIfStatement(parent) || (parent && Node.isPrefixUnaryExpression(parent) && Node.isIfStatement(parent.getParent()))) {
          kind = 'if-statement';
        } else if (Node.isConditionalExpression(parent)) {
          kind = 'ternary';
        } else if (Node.isBinaryExpression(parent) && parent.getOperatorToken().getKind() === SyntaxKind.AmpersandAmpersandToken) {
          kind = 'logical-and';
        }

        const startLinePos = sourceFile.getLineAndColumnAtPos(call.getStart());

        occurrences.push({
          filePath,
          line: startLinePos.line,
          column: startLinePos.column,
          flagName,
          kind,
          codeSnippet: call.getText()
        });
      }
    }

    return occurrences;
  }

  private extractFlagNameFromCall(call: CallExpression): string | null {
    const exprText = call.getExpression().getText();

    // Matches: flagsmith.hasFeature, flags.hasFeature, hasFeature, useFlag, flagsmith.getFeatureValue
    const isFlagsmithCall = 
      exprText.endsWith('.hasFeature') ||
      exprText.endsWith('.getFeatureValue') ||
      exprText === 'hasFeature' ||
      exprText === 'useFlag' ||
      exprText.endsWith('.isFeatureEnabled');

    if (!isFlagsmithCall) return null;

    const args = call.getArguments();
    if (args.length === 0) return null;

    const firstArg = args[0];
    if (Node.isStringLiteral(firstArg)) {
      return firstArg.getLiteralValue();
    }

    return null;
  }
}
