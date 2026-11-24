import React from 'react';
import flagsmith from 'flagsmith';

export const AnalyticsDashboard: React.FC = () => {
  const isExperimentRunning = flagsmith.hasFeature('v2_analytics_chart');
  const chartVariant = flagsmith.getFeatureValue('v2_analytics_chart') || 'bar_chart';

  return (
    <div className="analytics-card">
      <h3>Live Revenue Analytics</h3>
      {isExperimentRunning && (
        <div className="experiment-pill">
          Running A/B Experiment Variant: <strong>{chartVariant}</strong>
        </div>
      )}
      <div className="chart-placeholder">
        {chartVariant === 'bar_chart' ? '📊 Interactive Bar Chart' : '📈 Realtime Sparkline Chart'}
      </div>
    </div>
  );
};
