export const PRICE_MODEL = {
  name: "Price Prediction",
  algorithm: "LightGBM",
  task: "Regression · Time-series dynamic pricing",
  description:
    "Forecasts the optimal nightly price for each room type using historical booking signals, seasonality, and demand trends.",
  dataset: "Hotel Booking Demand Dataset (Kaggle)",
  metrics: {
    trainMape: 0.1256,
    testMape: 0.1592,
    mae: 15.4575,
    rmse: 23.9989,
    trainingTime: 7.5639,
    predictionTime: 0.1899,
  },
};

export const SENTIMENT_MODEL = {
  name: "Sentiment Analysis",
  algorithm: "DistilBERT (fine-tuned)",
  task: "Text classification · Review sentiment",
  description:
    "Classifies guest review text into sentiment categories to power rating insights and review summaries.",
  dataset: "HRAST reviews dataset (Kaggle)",
  metrics: {
    trainF1: 0.9900200999482989,
    testF1: 0.9362843454869113,
    precision: 0.9355970173767278,
    recall: 0.9370402423193422,
    accuracy: 0.9370402423193422,
  },
};
