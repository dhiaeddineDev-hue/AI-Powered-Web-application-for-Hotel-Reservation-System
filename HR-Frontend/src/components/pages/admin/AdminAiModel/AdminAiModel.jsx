import { Box, Typography } from "@mui/material";
import { MdPriceChange, MdSentimentSatisfiedAlt } from "react-icons/md";
import { PRICE_MODEL, SENTIMENT_MODEL } from "@/utils/aiModelData";
import ModelResultCard from "@/components/features/admin/ModelResultCard/ModelResultCard";
import { adminAiModelStyles } from "@/components/pages/admin/AdminAiModel/AdminAiModel.styles";
import MetricCard from "@/components/features/admin/MetricCard/MetricCard";

const PRICE_ACCENT = "#2E6F95";
const SENTIMENT_ACCENT = "#1A8754";

const pct = (v) => `${(v * 100).toFixed(2)}%`;

const AdminAiModel = () => {
  const p = PRICE_MODEL.metrics;
  const s = SENTIMENT_MODEL.metrics;

  return (
    <Box sx={adminAiModelStyles.page}>
      <Box sx={adminAiModelStyles.header}>
        <Typography variant="h5" sx={adminAiModelStyles.title}>
          AI Models
        </Typography>
        <Typography sx={adminAiModelStyles.subtitle}>
          Training results and evaluation metrics for the platform's machine
          learning models.
        </Typography>
      </Box>

      <Box sx={adminAiModelStyles.grid}>
        <ModelResultCard
          icon={<MdPriceChange />}
          accent={PRICE_ACCENT}
          name={PRICE_MODEL.name}
          algorithm={PRICE_MODEL.algorithm}
          task={PRICE_MODEL.task}
          description={PRICE_MODEL.description}
          dataset={PRICE_MODEL.dataset}
          chart={{
            title: "Error metrics (lower is better)",
            labels: ["Test MAPE", "MAE", "RMSE"],
            values: [p.testMape * 100, p.mae, p.rmse],
            max: Math.ceil(p.rmse + 5),
            valueFormatter: (v) => v.toFixed(2),
          }}
          metrics={
            <>
              <MetricCard
                label="Test MAPE"
                value={pct(p.testMape)}
                hint="Mean Absolute Percentage Error on the test set. Lower is better."
                accent={PRICE_ACCENT}
                highlight
              />
              <MetricCard
                label="Train MAPE"
                value={pct(p.trainMape)}
                hint="MAPE on the training set."
              />
              <MetricCard
                label="MAE"
                value={`$${p.mae.toFixed(2)}`}
                hint="Mean Absolute Error in dollars per night."
              />
              <MetricCard
                label="RMSE"
                value={`$${p.rmse.toFixed(2)}`}
                hint="Root Mean Squared Error; penalizes larger errors."
              />
              <MetricCard
                label="Training Time"
                value={`${p.trainingTime.toFixed(2)}s`}
                hint="Time to train the model."
              />
              <MetricCard
                label="Prediction Time"
                value={`${p.predictionTime.toFixed(3)}s`}
                hint="Inference time per prediction batch."
              />
            </>
          }
        />

        <ModelResultCard
          icon={<MdSentimentSatisfiedAlt />}
          accent={SENTIMENT_ACCENT}
          name={SENTIMENT_MODEL.name}
          algorithm={SENTIMENT_MODEL.algorithm}
          task={SENTIMENT_MODEL.task}
          description={SENTIMENT_MODEL.description}
          dataset={SENTIMENT_MODEL.dataset}
          chart={{
            title: "Performance metrics (higher is better)",
            labels: ["Test F1", "Precision", "Recall", "Accuracy"],
            values: [
              s.testF1 * 100,
              s.precision * 100,
              s.recall * 100,
              s.accuracy * 100,
            ],
            max: 100,
            valueFormatter: (v) => `${v.toFixed(1)}%`,
          }}
          metrics={
            <>
              <MetricCard
                label="Test F1"
                value={pct(s.testF1)}
                hint="Harmonic mean of precision and recall on the test set."
                accent={SENTIMENT_ACCENT}
                highlight
              />
              <MetricCard
                label="Train F1"
                value={pct(s.trainF1)}
                hint="F1 score on the training set."
              />
              <MetricCard
                label="Accuracy"
                value={pct(s.accuracy)}
                hint="Proportion of correctly classified reviews."
              />
              <MetricCard
                label="Precision"
                value={pct(s.precision)}
                hint="Correct positive predictions over all positive predictions."
              />
              <MetricCard
                label="Recall"
                value={pct(s.recall)}
                hint="Correct positive predictions over all actual positives."
              />
            </>
          }
        />
      </Box>
    </Box>
  );
};

export default AdminAiModel;
