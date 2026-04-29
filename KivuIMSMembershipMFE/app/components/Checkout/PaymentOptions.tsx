import React, { useContext, useState } from "react";
import {
  Box,
  Typography,
  Container,
  Button,
  Paper,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  Divider,
  TextField,
  Select,
  MenuItem,
  InputLabel,
  Collapse,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import CreditCardIcon from "@mui/icons-material/CreditCard";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import PaymentIcon from "@mui/icons-material/Payment";
import {
  BRAND_COLOR,
  BRAND_HOVER,
  KivuI18nContext,
  localizedPath,
  PhoneCountryCodeMap,
  useKivunovaTranslation,
} from "@kivunova/kivufrontendcommon";
import { ROUTE_ORDER_SUMMARY, ROUTE_PLANS } from "../../constants/routes";
import type { RootState } from "../../store/store";
import AnimatedContainer from "../common/AnimatedContainer";
import { PaymentMethod } from "../Payments/enums/paymentEnums";

const PaymentOptions: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useKivunovaTranslation();
  const { language, defaultLang } = useContext(KivuI18nContext) || {};
  const selectedPlanFromRedux = useSelector(
    (state: RootState) => state.plans.selectedPlanForCheckout,
  );
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>(
    PaymentMethod.MTN_MOMO,
  );
  const [mtnPhoneCountryCode, setMtnPhoneCountryCode] = useState("+250");
  const [mtnPhoneNumber, setMtnPhoneNumber] = useState("");
  const [airtelPhoneCountryCode, setAirtelPhoneCountryCode] = useState("+250");
  const [airtelPhoneNumber, setAirtelPhoneNumber] = useState("");
  const [cardEmail, setCardEmail] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCVC, setCardCVC] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardCountry, setCardCountry] = useState("RW");

  const planData = selectedPlanFromRedux ?? null;

  const handlePaymentMethodChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setSelectedMethod(event.target.value as PaymentMethod);
  };

  const handleProcessPayment = () => {
    // TODO: Implement payment processing
    console.log("Processing payment:", {
      plan: planData,
      method: selectedMethod,
      mtnPhone:
        selectedMethod === PaymentMethod.MTN_MOMO
          ? `${mtnPhoneCountryCode}${mtnPhoneNumber}`
          : undefined,
      airtelPhone:
        selectedMethod === PaymentMethod.AIRTEL_MONEY
          ? `${airtelPhoneCountryCode}${airtelPhoneNumber}`
          : undefined,
      cardDetails:
        selectedMethod === PaymentMethod.CREDIT_DEBIT
          ? {
              email: cardEmail,
              cardNumber,
              expiry: cardExpiry,
              cvc: cardCVC,
              name: cardName,
              country: cardCountry,
            }
          : undefined,
    });
    // Navigate to success page or handle payment
    alert(`Payment processing with ${selectedMethod}...`);
  };

  const handleBack = () => {
    if (planData) {
      navigate(localizedPath(ROUTE_ORDER_SUMMARY, language, defaultLang), {
        state: { plan: planData },
      });
    } else {
      navigate(localizedPath(ROUTE_PLANS, language, defaultLang));
    }
  };

  if (!planData) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          background:
            "linear-gradient(135deg, #667eea 0%, #764ba2 25%, #6f49c9 50%, #5b36b0 75%, #4c2a85 100%)",
          position: "relative",
          overflow: "hidden",
          py: 6,
          px: { xs: 2, sm: 3, md: 4 },
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Container maxWidth="md">
          <Paper sx={{ p: 4, textAlign: "center" }}>
            <Typography variant="h5" sx={{ mb: 2 }}>
              {t("payment-options-no-plan", "No plan selected")}
            </Typography>
            <Button
              variant="contained"
              onClick={() =>
                navigate(localizedPath(ROUTE_PLANS, language, defaultLang))
              }
              sx={{
                backgroundColor: BRAND_COLOR,
                "&:hover": { backgroundColor: BRAND_HOVER },
              }}
            >
              {t("payment-options-browse-plans", "Browse Plans")}
            </Button>
          </Paper>
        </Container>
      </Box>
    );
  }

  const totalAmount = planData.price;

  const paymentMethods = [
    {
      value: PaymentMethod.MTN_MOMO,
      label: t("payment-options-method-mtn-label", "MTN Momo"),
      icon: <AccountBalanceWalletIcon />,
      description: t(
        "payment-options-method-mtn-description",
        "Pay using MTN Mobile Money",
      ),
    },
    {
      value: PaymentMethod.AIRTEL_MONEY,
      label: t("payment-options-method-airtel-label", "Airtel Money"),
      icon: <AccountBalanceWalletIcon />,
      description: t(
        "payment-options-method-airtel-description",
        "Pay using Airtel Money",
      ),
    },
    {
      value: PaymentMethod.CREDIT_DEBIT,
      label: t("payment-options-method-card-label", "Pay With Card"),
      icon: <CreditCardIcon />,
      description: t(
        "payment-options-method-card-description",
        "Pay with Visa, Mastercard, or other cards",
      ),
    },
    {
      value: PaymentMethod.PAYPAL,
      label: t("payment-options-method-paypal-label", "PayPal"),
      icon: <PaymentIcon />,
      description: t(
        "payment-options-method-paypal-description",
        "Pay securely with your PayPal account",
      ),
    },
  ];

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg, #667eea 0%, #764ba2 25%, #6f49c9 50%, #5b36b0 75%, #4c2a85 100%)",
        position: "relative",
        overflow: "hidden",
        py: 6,
        px: { xs: 2, sm: 3, md: 4 },
      }}
    >
      {/* Animated background elements */}
      <Box
        sx={{
          position: "absolute",
          top: "-30%",
          right: "-15%",
          width: "500px",
          height: "500px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)",
          animation: "float 20s ease-in-out infinite",
          "@keyframes float": {
            "0%, 100%": {
              transform: "translate(0, 0) rotate(0deg)",
            },
            "50%": {
              transform: "translate(-30px, -30px) rotate(180deg)",
            },
          },
        }}
      />
      <Box
        sx={{
          position: "absolute",
          bottom: "-20%",
          left: "-10%",
          width: "400px",
          height: "400px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255,255,255,0.08) 0%, transparent 70%)",
          animation: "float 15s ease-in-out infinite reverse",
          "@keyframes float": {
            "0%, 100%": {
              transform: "translate(0, 0) rotate(0deg)",
            },
            "50%": {
              transform: "translate(30px, 30px) rotate(-180deg)",
            },
          },
        }}
      />

      <Container maxWidth="md" sx={{ position: "relative", zIndex: 1 }}>
        <AnimatedContainer
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <Paper
            elevation={8}
            sx={{
              borderRadius: 3,
              overflow: "hidden",
              background: "rgba(255, 255, 255, 0.95)",
              backdropFilter: "blur(10px)",
            }}
          >
            {/* Header */}
            <Box
              sx={{
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                color: "white",
                p: 4,
                textAlign: "center",
              }}
            >
              <Typography
                fontWeight="bold"
                sx={{
                  fontSize: {
                    xs: "1.25rem",
                    sm: "1.60rem",
                    md: "2.65rem",
                    lg: "2.75rem",
                  },
                  lineHeight: 1.3,
                  mb: 2,
                  color: "white",
                  letterSpacing: { xs: "0.01em", md: "0.02em" },
                  textShadow: "0 2px 10px rgba(0,0,0,0.2)",
                }}
              >
                {t("payment-options-heading", "Payment Options")}
              </Typography>
              <Typography
                variant="h6"
                sx={{
                  fontSize: { xs: "1rem", sm: "1.125rem", md: "1.25rem" },
                  lineHeight: 1.7,
                  color: "rgba(255, 255, 255, 0.9)",
                  fontWeight: 400,
                  opacity: 0.9,
                }}
              >
                {t(
                  "payment-options-subheading",
                  "Choose your preferred payment method",
                )}
              </Typography>
            </Box>

            {/* Content */}
            <Box sx={{ p: 4 }}>
              {/* Order Summary */}
              <Box
                sx={{
                  mb: 4,
                  p: 2,
                  bgcolor: "rgba(0,0,0,0.02)",
                  borderRadius: 2,
                }}
              >
                <Typography
                  variant="subtitle2"
                  color="text.secondary"
                  sx={{ mb: 1 }}
                >
                  {t("payment-options-plan-label", "Plan")}: {planData.name}
                </Typography>
                <Typography variant="h6" fontWeight="bold">
                  {t("payment-options-total-label", "Total")}:{" "}
                  {planData.currency} {totalAmount.toLocaleString()}
                </Typography>
              </Box>

              <Divider sx={{ my: 3 }} />

              {/* Payment Methods */}
              <FormControl component="fieldset" fullWidth>
                <Typography variant="h6" fontWeight="bold" sx={{ mb: 3 }}>
                  {t("payment-options-select-method", "Select Payment Method")}
                </Typography>
                <RadioGroup
                  value={selectedMethod}
                  onChange={handlePaymentMethodChange}
                >
                  {paymentMethods.map((method) => {
                    const isSelected = selectedMethod === method.value;
                    return (
                      <Paper
                        key={method.value}
                        elevation={isSelected ? 4 : 1}
                        sx={{
                          mb: 2,
                          borderRadius: 2,
                          border: isSelected
                            ? `2px solid ${BRAND_COLOR}`
                            : "2px solid transparent",
                          transition: "all 0.3s ease",
                          overflow: "hidden",
                        }}
                      >
                        <Box
                          sx={{
                            p: 3,
                            cursor: "pointer",
                            "&:hover": {
                              backgroundColor: "rgba(111, 73, 201, 0.02)",
                            },
                          }}
                          onClick={() =>
                            setSelectedMethod(method.value as PaymentMethod)
                          }
                        >
                          <FormControlLabel
                            value={method.value}
                            control={<Radio />}
                            label={
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 2,
                                }}
                              >
                                <Box
                                  sx={{
                                    color: BRAND_COLOR,
                                    display: "flex",
                                    alignItems: "center",
                                  }}
                                >
                                  {method.icon}
                                </Box>
                                <Box>
                                  <Typography variant="h6" fontWeight="bold">
                                    {method.label}
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                  >
                                    {method.description}
                                  </Typography>
                                </Box>
                              </Box>
                            }
                            sx={{ m: 0, width: "100%" }}
                          />
                        </Box>

                        {/* Collapsible Content */}
                        <Collapse in={isSelected}>
                          <Box sx={{ px: 3, pb: 3, pt: 0 }}>
                            <Divider sx={{ mb: 3 }} />

                            {/* MTN Momo Content */}
                            {method.value === PaymentMethod.MTN_MOMO && (
                              <Box>
                                <Typography
                                  variant="body2"
                                  sx={{ mb: 2, fontWeight: 500 }}
                                >
                                  {t(
                                    "payment-options-mtn-instruction",
                                    "Enter your MTN Mobile Money phone number",
                                  )}
                                </Typography>
                                <Box
                                  sx={{
                                    display: "flex",
                                    flexDirection: { xs: "column", md: "row" },
                                    gap: 2,
                                    alignItems: "flex-start",
                                  }}
                                >
                                  <FormControl
                                    sx={{
                                      flex: { xs: "1 1 100%", md: "0 0 160px" },
                                      minWidth: { xs: 0, md: 140 },
                                      width: { xs: "100%", md: "auto" },
                                    }}
                                    variant="outlined"
                                  >
                                    <InputLabel id="mtn-phone-country-code-label">
                                      {t("payment-options-code-label", "Code")}
                                    </InputLabel>
                                    <Select
                                      value={mtnPhoneCountryCode}
                                      onChange={(e) =>
                                        setMtnPhoneCountryCode(e.target.value)
                                      }
                                      labelId="mtn-phone-country-code-label"
                                      id="mtn-phone-country-code"
                                      label={t(
                                        "payment-options-code-label",
                                        "Code",
                                      )}
                                    >
                                      {Object.keys(PhoneCountryCodeMap).map(
                                        (key) => (
                                          <MenuItem
                                            key={key}
                                            value={
                                              PhoneCountryCodeMap[key].code
                                            }
                                          >
                                            {`${PhoneCountryCodeMap[key].flag} ${PhoneCountryCodeMap[key].code}`}
                                          </MenuItem>
                                        ),
                                      )}
                                    </Select>
                                  </FormControl>
                                  <TextField
                                    label={t(
                                      "payment-options-phone-number-label",
                                      "Phone Number",
                                    )}
                                    value={mtnPhoneNumber}
                                    onChange={(e) =>
                                      setMtnPhoneNumber(e.target.value)
                                    }
                                    fullWidth
                                    placeholder="782484464"
                                  />
                                </Box>
                              </Box>
                            )}

                            {/* Airtel Money Content */}
                            {method.value === PaymentMethod.AIRTEL_MONEY && (
                              <Box>
                                <Typography
                                  variant="body2"
                                  sx={{ mb: 2, fontWeight: 500 }}
                                >
                                  {t(
                                    "payment-options-airtel-instruction",
                                    "Enter your Airtel Money phone number",
                                  )}
                                </Typography>
                                <Box
                                  sx={{
                                    display: "flex",
                                    flexDirection: { xs: "column", md: "row" },
                                    gap: 2,
                                    alignItems: "flex-start",
                                  }}
                                >
                                  <FormControl
                                    sx={{
                                      flex: { xs: "1 1 100%", md: "0 0 160px" },
                                      minWidth: { xs: 0, md: 140 },
                                      width: { xs: "100%", md: "auto" },
                                    }}
                                    variant="outlined"
                                  >
                                    <InputLabel id="airtel-phone-country-code-label">
                                      {t("payment-options-code-label", "Code")}
                                    </InputLabel>
                                    <Select
                                      value={airtelPhoneCountryCode}
                                      onChange={(e) =>
                                        setAirtelPhoneCountryCode(
                                          e.target.value,
                                        )
                                      }
                                      labelId="airtel-phone-country-code-label"
                                      id="airtel-phone-country-code"
                                      label={t(
                                        "payment-options-code-label",
                                        "Code",
                                      )}
                                    >
                                      {Object.keys(PhoneCountryCodeMap).map(
                                        (key) => (
                                          <MenuItem
                                            key={key}
                                            value={
                                              PhoneCountryCodeMap[key].code
                                            }
                                          >
                                            {`${PhoneCountryCodeMap[key].flag} ${PhoneCountryCodeMap[key].code}`}
                                          </MenuItem>
                                        ),
                                      )}
                                    </Select>
                                  </FormControl>
                                  <TextField
                                    label={t(
                                      "payment-options-phone-number-label",
                                      "Phone Number",
                                    )}
                                    value={airtelPhoneNumber}
                                    onChange={(e) =>
                                      setAirtelPhoneNumber(e.target.value)
                                    }
                                    fullWidth
                                    placeholder="782484464"
                                  />
                                </Box>
                              </Box>
                            )}

                            {/* Pay With Card Content */}
                            {method.value === PaymentMethod.CREDIT_DEBIT && (
                              <Box>
                                {/* Email Field */}
                                <TextField
                                  label={t(
                                    "payment-options-card-email-label",
                                    "Email",
                                  )}
                                  type="email"
                                  value={cardEmail}
                                  onChange={(e) => setCardEmail(e.target.value)}
                                  fullWidth
                                  sx={{ mb: 3 }}
                                  placeholder="Email"
                                />

                                {/* Card Information */}
                                <Box sx={{ mb: 3 }}>
                                  <Typography
                                    variant="body2"
                                    sx={{ mb: 1, fontWeight: 500 }}
                                  >
                                    {t(
                                      "payment-options-card-info-label",
                                      "Card information",
                                    )}
                                  </Typography>
                                  <Box
                                    sx={{
                                      display: "flex",
                                      flexDirection: {
                                        xs: "column",
                                        md: "row",
                                      },
                                      gap: 1,
                                      mb: 1,
                                    }}
                                  >
                                    <TextField
                                      placeholder="1234 1234 1234 1234"
                                      value={cardNumber}
                                      onChange={(e) =>
                                        setCardNumber(e.target.value)
                                      }
                                      fullWidth
                                      sx={{ flex: { xs: "1 1 100%", md: 2 } }}
                                    />
                                    <Box
                                      sx={{
                                        display: "flex",
                                        gap: 1,
                                        flex: { xs: "1 1 100%", md: 2 },
                                      }}
                                    >
                                      <TextField
                                        placeholder="MM / YY"
                                        value={cardExpiry}
                                        onChange={(e) =>
                                          setCardExpiry(e.target.value)
                                        }
                                        sx={{ flex: 1 }}
                                      />
                                      <TextField
                                        placeholder="CVC"
                                        value={cardCVC}
                                        onChange={(e) =>
                                          setCardCVC(e.target.value)
                                        }
                                        sx={{ flex: 1 }}
                                      />
                                    </Box>
                                  </Box>
                                  <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
                                    <Typography
                                      variant="caption"
                                      color="text.secondary"
                                    >
                                      VISA • Mastercard • Amex • Discover
                                    </Typography>
                                  </Box>
                                </Box>

                                {/* Name on Card */}
                                <TextField
                                  label={t(
                                    "payment-options-card-name-label",
                                    "Name on card",
                                  )}
                                  value={cardName}
                                  onChange={(e) => setCardName(e.target.value)}
                                  fullWidth
                                  sx={{ mb: 3 }}
                                  placeholder="Name on card"
                                />

                                {/* Country or Region */}
                                <TextField
                                  label={t(
                                    "payment-options-card-country-label",
                                    "Country or region",
                                  )}
                                  select
                                  value={cardCountry}
                                  onChange={(e) =>
                                    setCardCountry(e.target.value)
                                  }
                                  fullWidth
                                  SelectProps={{
                                    native: true,
                                  }}
                                  sx={{ mb: 2 }}
                                >
                                  <option value="RW">Rwanda</option>
                                  <option value="UG">Uganda</option>
                                  <option value="KE">Kenya</option>
                                  <option value="TZ">Tanzania</option>
                                </TextField>
                              </Box>
                            )}

                            {/* PayPal Content */}
                            {method.value === PaymentMethod.PAYPAL && (
                              <Box>
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                >
                                  {t(
                                    "payment-options-paypal-redirect",
                                    "You will be redirected to PayPal to complete your payment.",
                                  )}
                                </Typography>
                              </Box>
                            )}
                          </Box>
                        </Collapse>
                      </Paper>
                    );
                  })}
                </RadioGroup>
              </FormControl>

              <Divider sx={{ my: 4 }} />

              {/* Action Buttons */}
              <Box
                sx={{
                  display: "flex",
                  gap: 2,
                  flexDirection: { xs: "column", sm: "row" },
                }}
              >
                <Button
                  variant="outlined"
                  onClick={handleBack}
                  fullWidth
                  sx={{
                    borderColor: BRAND_COLOR,
                    color: BRAND_COLOR,
                    "&:hover": {
                      borderColor: BRAND_HOVER,
                      backgroundColor: "rgba(111, 73, 201, 0.04)",
                    },
                  }}
                >
                  {t("payment-options-btn-back", "Back")}
                </Button>
                <Button
                  variant="contained"
                  onClick={handleProcessPayment}
                  fullWidth
                  sx={{
                    backgroundColor: "#936DAE",
                    color: "white",
                    "&:hover": {
                      backgroundColor: "#A682C0",
                      transform: "translateY(-2px)",
                      boxShadow: "0 8px 20px rgba(147, 109, 174, 0.4)",
                    },
                    transition: "all 0.3s ease",
                    py: 1.5,
                    fontSize: "1rem",
                    fontWeight: "bold",
                  }}
                >
                  {t("payment-options-btn-complete", "Complete Payment")}
                </Button>
              </Box>
            </Box>
          </Paper>
        </AnimatedContainer>
      </Container>
    </Box>
  );
};

export default PaymentOptions;
