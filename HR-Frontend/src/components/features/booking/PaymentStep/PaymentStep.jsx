import { useState } from "react";
import {
  Box,
  Typography,
  Button,
  Checkbox,
  FormControlLabel,
  Collapse,
} from "@mui/material";
import { MdCreditCard, MdStorefront, MdCheckCircle } from "react-icons/md";
import { paymentStepStyles } from "@/components/features/booking/PaymentStep/PaymentStep.styles";

const OPTIONS = [
  {
    value: "card",
    title: "Pay by card",
    hint: "Pay securely online with your credit or debit card.",
    icon: MdCreditCard,
  },
  {
    value: "pay_at_property",
    title: "Pay at the property",
    hint: "Settle your bill when you arrive at the hotel.",
    icon: MdStorefront,
  },
];

const PaymentStep = ({ method, onSelectMethod, onBack, onNext }) => {
  const [cardConfirmed, setCardConfirmed] = useState(false);

  const canContinue =
    method === "pay_at_property" || (method === "card" && cardConfirmed);

  return (
    <Box sx={paymentStepStyles.wrap}>
      <Typography variant="h6" sx={paymentStepStyles.title}>
        Payment method
      </Typography>
      <Typography sx={paymentStepStyles.subtitle}>
        Choose how you would like to pay for your stay.
      </Typography>

      <Box sx={paymentStepStyles.options}>
        {OPTIONS.map((option) => {
          const Icon = option.icon;
          const selected = method === option.value;
          return (
            <Box
              key={option.value}
              onClick={() => onSelectMethod(option.value)}
              sx={paymentStepStyles.option(selected)}
            >
              <Icon size={26} />
              <Box sx={paymentStepStyles.optionText}>
                <Typography sx={paymentStepStyles.optionTitle}>
                  {option.title}
                </Typography>
                <Typography sx={paymentStepStyles.optionHint}>
                  {option.hint}
                </Typography>
              </Box>
              {selected ? (
                <MdCheckCircle size={22} color="#1A8754" />
              ) : (
                <Box sx={paymentStepStyles.radioEmpty} />
              )}
            </Box>
          );
        })}
      </Box>

      <Collapse in={method === "card"} unmountOnExit>
        <Box sx={paymentStepStyles.cardConfirmBox}>
          <FormControlLabel
            control={
              <Checkbox
                checked={cardConfirmed}
                onChange={(event) => setCardConfirmed(event.target.checked)}
                color="secondary"
              />
            }
            label="I confirm that my card details are valid and correct."
          />
          <Typography sx={paymentStepStyles.cardNote}>
            This is a demo checkout — no real card is charged.
          </Typography>
        </Box>
      </Collapse>

      <Box sx={paymentStepStyles.actions}>
        <Button variant="text" color="inherit" onClick={onBack}>
          Back
        </Button>
        <Button
          variant="contained"
          color="primary"
          size="large"
          disabled={!canContinue}
          onClick={onNext}
        >
          Review booking
        </Button>
      </Box>
    </Box>
  );
};

export default PaymentStep;
