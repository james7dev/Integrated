import React, {
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import { Box, Link, Step, StepLabel, Stepper, Typography } from "@mui/material";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useNavigate } from "react-router-dom";
import {
  BRAND_COLOR,
  KivuI18nContext,
  KivuEnvConfigContext,
  localizedPath,
  useKivunovaTranslation,
  PhoneCountryCodeMap,
  API_RESPONSE_CODE,
  sendSentryLog,
  SENTRY_LOG_LEVEL
} from "@kivunova/kivufrontendcommon";
import { PAGE_ROUTE_LOGIN } from "@kivunova/kivufrontendcommon";
import { getPrivacyPolicyUrl } from "../../constants/kivunovaWebsite";
import { RegistrationStepConfig } from "./constants/registrationConstants";
import { RegistrationData } from "./types/registrationTypes";
import AdminInfoForm from "./AdminInfoForm";
import CompanyInfoForm from "./CompanyInfoForm";
import ReviewAndSubmit from "./ReviewAndSubmit";
import { useAppDispatch, useAppSelector } from "../../hooks/reduxHooks";
import { setFormData } from "../../store/slices/registrationSlice";
import AuthSidePanel from "../common/AuthSidePanel/AuthSidePanel";
import { linkButtonSx } from "../common/constants/buttonStyles";
import { copyrightText } from "../common/responsive";
import RenderRegistrationIcon from "./RenderRegistrationIcon";
import AppButton from "../common/AppButton";
import {
  authFormCardMotion,
  authFormItemMotion
} from "../common/constants/authFormStyles";
import { defaultRegistrationValues } from "./constants/registrationConstants";
import {
  getRegistrationAdminSchema,
  getRegistrationCompanySchema,
  transformRegistrationToRequest
} from "./utils/registrationUtils";
import useCreateAccount from "../../hooks/api/useCreateAccount";
import AuthRightSidePanel from "../common/AuthSidePanel/AuthRightSidePanel";

const Registration: React.FC = () => {
  const dispatch = useAppDispatch();
  const useCreateAccountMutation = useCreateAccount();
  const originalFormData = useAppSelector(
    (state) =>
      state.registration?.registrationFormData ?? defaultRegistrationValues
  );
  const { t } = useKivunovaTranslation();
  const navigate = useNavigate();
  const { language, defaultLang } = useContext(KivuI18nContext) || {};
  const { countryCode: envCountryCode } =
    useContext(KivuEnvConfigContext) || {};
  const [activeStep, setActiveStep] = useState(0);
  const cloneDeep = <T,>(obj: T): T =>
    JSON.parse(JSON.stringify(obj != null ? obj : {}));

  const phoneMapKeys = Object.keys(PhoneCountryCodeMap || {});
  const defaultPhoneCountryCode =
    (envCountryCode && PhoneCountryCodeMap?.[envCountryCode]?.countryCode) ||
    (phoneMapKeys.length > 0
      ? PhoneCountryCodeMap[phoneMapKeys[0]]?.countryCode
      : null) ||
    "";

  const formData = {
    admin: {
      ...cloneDeep(originalFormData?.admin ?? defaultRegistrationValues.admin),
      phoneCountryCode:
        originalFormData?.admin?.phoneCountryCode || defaultPhoneCountryCode
    },
    company: cloneDeep(
      originalFormData?.company ?? defaultRegistrationValues.company
    )
  };

  const adminSchema = useMemo(() => {
    return getRegistrationAdminSchema(t);
  }, []);

  const companySchema = useMemo(() => {
    return getRegistrationCompanySchema(t);
  }, []);

  const schemaList = [adminSchema, companySchema];
  const currentSchema = schemaList[activeStep] || adminSchema;
  const currentStepConfig = RegistrationStepConfig[activeStep];

  const isLoading = useCreateAccountMutation.isPending;

  const renderStep = (): ReactNode => {
    switch (activeStep) {
      case 1:
        return (
          <CompanyInfoForm
            control={control}
            errors={errors}
            watch={watch}
            setValue={setValue}
          />
        );
      case 2:
        return <ReviewAndSubmit allData={formData} />;

      default:
        return <AdminInfoForm control={control} errors={errors} />;
    }
  };

  const {
    control,
    handleSubmit,
    trigger,
    formState: { errors },
    watch,
    setValue,
    getValues,
    reset
  } = useForm<RegistrationData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: yupResolver(currentSchema as any),
    defaultValues: cloneDeep(formData),
    mode: "all"
  });

  const handleNext = async () => {
    const valid = await trigger();

    // ❌ Validation failed
    if (!valid) {
      sendSentryLog(
        SENTRY_LOG_LEVEL.WARNING,
        "Registration step validation failed",
        undefined,
        undefined,
        undefined,
        { step: activeStep }
      );
      return;
    }

    const currentValues = getValues();
    const updatedData = { ...formData, ...currentValues };
    const payload = cloneDeep(updatedData);

    dispatch(setFormData(payload));
    sendSentryLog(
      SENTRY_LOG_LEVEL.INFO,
      "Registration advanced to next step",
      undefined,
      undefined,
      undefined,
      { fromStep: activeStep, toStep: activeStep + 1 }
    );
    setActiveStep((p) => p + 1);
  };

  const handleBack = () => {
    sendSentryLog(
      SENTRY_LOG_LEVEL.INFO,
      "Registration navigated back",
      undefined,
      undefined,
      undefined,
      { fromStep: activeStep, toStep: activeStep - 1 }
    );

    setActiveStep((p) => p - 1);
  };

  const onSubmit = async (data: RegistrationData) => {
    const request = transformRegistrationToRequest(data);

    sendSentryLog(
      SENTRY_LOG_LEVEL.INFO,
      "Started registration form submission",
      undefined,
      undefined,
      undefined,
      { action: "registration-submit" }
    );

    try {
      await useCreateAccountMutation.mutateAsync(request, {
        onSuccess: (response) => {
          if (response.register.code !== API_RESPONSE_CODE.OK) return;

          //Success
          sendSentryLog(
            SENTRY_LOG_LEVEL.INFO,
            "Registration completed successfully, navigating to login",
            undefined,
            undefined,
            undefined
          );

          navigate(localizedPath(PAGE_ROUTE_LOGIN, language, defaultLang));
        }
      });
    } catch (e) {
      console.error("something went wrong", e);
    }
  };

  useEffect(() => {
    const plain = cloneDeep(originalFormData ?? defaultRegistrationValues);
    const dataToReset: RegistrationData = {
      ...plain,
      admin: {
        ...plain.admin,
        phoneCountryCode:
          originalFormData?.admin?.phoneCountryCode || defaultPhoneCountryCode
      }
    };
    reset(dataToReset);
  }, [activeStep, originalFormData, defaultPhoneCountryCode]);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: {
          xs: "column",
          sm: "column",
          md: "row"
        },
        width: "100%",
        minHeight: "100vh",
        height: "100vh"
      }}
    >
      <Box
        sx={{
          display: { xs: "none", sm: "none", md: "flex" },
          width: { md: "50%" },
          minHeight: { md: "100vh" },
          justifyContent: "center",
          alignItems: "center"
        }}
      >
        <AuthSidePanel />
      </Box>

      <AuthRightSidePanel>
        <Box
          component={motion.div}
          {...authFormCardMotion}
          sx={{
            flex: 1,
            width: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: { xs: "flex-start", md: "center" },
            alignItems: "center",
            p: { xs: 2, sm: 3, md: 4 }
          }}
        >
          <Box
            sx={{
              width: "100%",
              maxWidth: { xs: "100%", sm: 640, md: 700 },
              display: "flex",
              flexDirection: "column"
            }}
          >
            <motion.div
              variants={authFormItemMotion}
              initial="initial"
              animate="animate"
            >
              <Typography
                variant="h5"
                fontWeight="bold"
                sx={{ mb: { xs: 2, sm: 3 }, textAlign: "center" }}
              >
                {t("register", "Register")}
              </Typography>
            </motion.div>

            <Stepper
              activeStep={activeStep}
              orientation="horizontal"
              sx={{
                width: "100%",
                maxWidth: { xs: "100%", sm: 640 },
                px: { xs: 0, sm: 2 },
                mb: { xs: 2, sm: 3 },
                "& .MuiStepLabel-root": { borderRadius: 2 },
                "& .MuiStepIcon-root": { borderRadius: 1 }
              }}
            >
              {RegistrationStepConfig.map((step, index) => (
                <Step key={step.titleTranslationKey}>
                  <StepLabel
                    icon={
                      <RenderRegistrationIcon
                        index={index}
                        activeStep={activeStep}
                      />
                    }
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        display: {
                          xs: "none",
                          sm: "none",
                          md: "flex"
                        },
                        color: index <= activeStep ? BRAND_COLOR : "inherit"
                      }}
                    >
                      {t(step.titleTranslationKey, step.title)}
                    </Typography>
                  </StepLabel>
                </Step>
              ))}
            </Stepper>

            <Box
              sx={{
                mt: { xs: 2, sm: 3 },
                width: "100%",
                px: { xs: 0, sm: 2 },
                pb: { xs: 4, sm: 6 }
              }}
            >
              <form
                onSubmit={handleSubmit(onSubmit)}
                data-testid="registration-form"
              >
                <Typography
                  variant="body2"
                  color="text.secondary"
                  textAlign="center"
                  sx={{ mb: { xs: 2, sm: 3 } }}
                >
                  {t(
                    currentStepConfig.labelTranslationKey,
                    currentStepConfig.labelText
                  )}
                </Typography>

                {renderStep()}

                {activeStep === RegistrationStepConfig.length - 1 && (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    textAlign="center"
                    sx={{ mt: 2, mb: 0 }}
                  >
                    {t(
                      "by-clicking-agree-terms",
                      "By clicking, you agree to our "
                    )}
                    <Link
                      href={getPrivacyPolicyUrl(
                        language || defaultLang || "en"
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      underline="always"
                      sx={linkButtonSx}
                      data-testid="registration-terms-link"
                    >
                      {t(
                        "terms-and-privacy-policy-link",
                        "Terms and Privacy Policy"
                      )}
                    </Link>
                  </Typography>
                )}

                <Box
                  sx={{
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    justifyContent: "space-between",
                    alignItems: "stretch",
                    gap: { xs: 2, sm: 3 },
                    mt: { xs: 4, sm: 5 }
                  }}
                >
                  {activeStep > 0 ? (
                    <AppButton
                      variant="secondary"
                      onClick={handleBack}
                      sx={{
                        minWidth: { xs: "100%", sm: 140 },
                        py: 1.5,
                        px: 3,
                        fontSize: "1rem"
                      }}
                      data-testid="registration-back"
                    >
                      {t("back", "Back")}
                    </AppButton>
                  ) : (
                    <Box />
                  )}

                  {activeStep < RegistrationStepConfig.length - 1 ? (
                    <AppButton
                      variant="primary"
                      type="button"
                      onClick={async (e) => {
                        e.preventDefault();
                        await handleNext();
                      }}
                      sx={{
                        minWidth: { xs: "100%", sm: 140 },
                        py: 1.5,
                        px: 3,
                        fontSize: "1rem"
                      }}
                      data-testid="registration-next"
                    >
                      {t("next", "Next")}
                    </AppButton>
                  ) : (
                    <AppButton
                      variant="primary"
                      type="submit"
                      disabled={isLoading}
                      sx={{
                        minWidth: { xs: "100%", sm: 140 },
                        py: 1.5,
                        px: 3,
                        fontSize: "1rem"
                      }}
                      data-testid="registration-submit"
                    >
                      {isLoading
                        ? t("processing", "processing...")
                        : t("submit", "Submit")}
                    </AppButton>
                  )}
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "flex-end",
                    mt: { xs: 3, sm: 4 }
                  }}
                >
                  <Typography variant="body2" data-testid="login-signup-text">
                    {t("have-account-login", "Already have an account?")}{" "}
                    <Link
                      component="button"
                      type="button"
                      underline="hover"
                      sx={linkButtonSx}
                      onClick={() =>
                        navigate(
                          localizedPath(PAGE_ROUTE_LOGIN, language, defaultLang)
                        )
                      }
                      data-testid="registration-to-login"
                    >
                      {t("registration.login-link-text", "Login")}
                    </Link>
                  </Typography>
                </Box>
              </form>
            </Box>

            <Box
              sx={{
                position: {
                  xs: "relative",
                  sm: "relative",
                  md: "absolute"
                },
                bottom: { md: 16 },
                display: {
                  xs: "flex",
                  sm: "flex",
                  md: "none"
                },
                justifyContent: "center",
                width: "100%",
                mt: { xs: 4, sm: 6 }
              }}
            >
              <Typography
                variant="caption"
                textAlign="center"
                data-testid="login-left-footer"
              >
                {copyrightText("kivunova", 2024)}
              </Typography>
            </Box>
          </Box>
        </Box>
      </AuthRightSidePanel>
    </Box>
  );
};

export default Registration;
