import { useEffect, useState, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useAppSelector, useAppDispatch } from "../store";
import { Modal, Button } from "antd";
import Datalist from "./DataList";
import { useNotificationContext } from "../context/NotificationContext";
import {
  getPaymentToken,
  processVaultedPayment,
} from "../store/features/paymentSlice";
import { resetPaymentStatus } from "../store/features/paymentSlice";
import style from "../pages/Pgaes.module.css";
import { useNavigate } from "react-router-dom";
import { submitOrders, resetSubmitStatus } from "../store/features/orderSlice";
import LoadingOverlay from "./LoadingOverlay";
import { updateSubmitedOrders } from "../store/features/orderSlice";
import config from "../config/configs";
const BASE_URL = config.SERVER_BASE_URL;
const TIKTOK_BASE_URL = config.TIKTOK_API_BASE_URL;

export default function VaultedCardPayment({
  Amount,
  visble,
  setVisble,
  maskedCard,
  Card,
}: any) {
  const dispatch = useAppDispatch();
  const companyInfo = useAppSelector((state) => state.company.company_info);
  const paymentToken = useAppSelector((state) => state.Payment.paymentToken);
  const paymentStatus = useAppSelector((state) => state.Payment.status);
  const paymentTokenStatus = useAppSelector((state) => state.Payment.tokenStatus);
  const selectedCard = useAppSelector((state) => state.Payment.selectedCard);
  const [isLoading, setIsLoading] = useState(false);
  const [isTokenLoading, setIsTokenLoading] = useState(false);
  const [isPayButtonDisabled, setIsPayButtonDisabled] = useState(false);
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false); // Track if we actually tried to submit orders
  const orders = useAppSelector((state) => state.order.orders);
  const currentOption = useAppSelector((state) => state.Shipping.currentOption);
  console.log(currentOption, "ordeasasdadasrs")
  console.log(orders, "sdfsdf")

  const payment_profile_id = companyInfo?.data?.payment_profile_id;
  const notificationApi = useNotificationContext();
  const [token, setToken] = useState<any>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const isFirstRender = useRef(true);
  const notificationShownRef = useRef(false);
  const tokenRetryCount = useRef(0);
  const maxRetries = 3;
  const checkedOrders = useAppSelector((state) => state.order.checkedOrders);
  const submitStatus = useAppSelector((state) => state.order.submitStatus);
  const submitError = useAppSelector((state) => state.order.error);
  console.log("selectedCard", selectedCard);
  // Track token loading state

  // Check if credits cover the full amount
  const isFullyCoveredByCredits = Amount === 0 || Amount === "0";

  useEffect(() => {
    // If credits cover the full amount (Amount === 0), always enable the button
    // and don't worry about payment token status
    if (isFullyCoveredByCredits) {
      setIsTokenLoading(false);
      setIsPayButtonDisabled(false);
      return;
    }

    if (paymentTokenStatus === "loading") {
      setIsTokenLoading(true);
      setIsPayButtonDisabled(true);
    } else if (paymentTokenStatus === "succeeded") {
      setIsTokenLoading(false);
      // Only enable the button if we have a valid token
      if (paymentToken?.payment_tokens && selectedCard) {
        const foundToken = paymentToken.payment_tokens.find(
          (t: any) => t?.associated_payment_method?.slice(-4) === selectedCard?.slice(-4) || t?.token === selectedCard
        );
        setIsPayButtonDisabled(!foundToken);
      } else {
        setIsPayButtonDisabled(true);
      }
      tokenRetryCount.current = 0;  // Reset retry counter on success
    } else if (paymentTokenStatus === "failed" && tokenRetryCount.current < maxRetries) {
      // If token retrieval failed, retry a few times
      tokenRetryCount.current += 1;
      const timer = setTimeout(() => {
        if (companyInfo?.data?.payment_profile_id) {
          dispatch(
            getPaymentToken({
              paymentProfileId: companyInfo.data.payment_profile_id,
            })
          );
        }
      }, 2000); // Wait 2 seconds before retrying

      return () => clearTimeout(timer);
    } else if (paymentTokenStatus === "failed") {
      setIsTokenLoading(false);
      setIsPayButtonDisabled(false); // Enable the button even if token failed, we'll show error on click

      // Only show warning if credits DON'T cover the full amount
      if (!notificationShownRef.current && !isFullyCoveredByCredits) {
        notificationApi.warning({
          message: "Payment Setup Issue",
          description: "There was a problem retrieving your payment details. You may need to retry payment.",
        });
        notificationShownRef.current = true;
      }
    }
  }, [paymentTokenStatus, paymentToken, selectedCard, companyInfo, dispatch, notificationApi, Amount, isFullyCoveredByCredits]);

  useEffect(() => {
    if (companyInfo?.data?.payment_profile_id) {
      setIsTokenLoading(true);
      dispatch(
        getPaymentToken({
          paymentProfileId: companyInfo.data.payment_profile_id,
        })
      );
      dispatch(resetSubmitStatus());
    }
  }, [companyInfo, Card, dispatch]);

  useEffect(() => {
    if (paymentToken?.payment_tokens && selectedCard) {
      const Token = paymentToken?.payment_tokens?.find(
        (token: any) => token?.associated_payment_method?.slice(-4) === selectedCard?.slice(-4) || token?.token === selectedCard
      );
      setToken(Token);
    }
  }, [paymentToken, selectedCard]);
  console.log("tooot", token);

  const proccessPayment = (isInvoice: boolean = false) => {
    // If still loading tokens or no token available (and credits don't cover full amount)
    if (!isFullyCoveredByCredits && !isInvoice) {
      if (isTokenLoading) {
        notificationApi.warning({
          message: "Payment Setup In Progress",
          description: "Please wait while we set up your payment details.",
        });
        return;
      }

      if (!token?.token) {
        notificationApi.error({
          message: "Payment Setup Error",
          description: "Your payment method isn't properly configured. Please select a different payment method or try again later.",
        });
        return;
      }
    }

    notificationShownRef.current = false;
    setIsLoading(true);

    // Process all orders using submitOrders API
    if (checkedOrders && checkedOrders.length > 0) {
      const submittedOrders = checkedOrders?.map((order: any) => {
        const orderToSubmit = orders?.data?.filter((o: any) => o.order_po === order.order_po);
        return orderToSubmit;
      }).flat().filter((order: any) => order && order.order_po);

      console.log("submittedOrders", submittedOrders);

      const editedSubmittedOrders = submittedOrders.map((order: any) => {
        const poParts = order.order_po.split("#");
        // IMPORTANT: look up the shipping option using the ORIGINAL order_po
        // (before trimming the prefix), because currentOption.allOptions stores
        // entries keyed by the original prefixed value (e.g. "etsy#4132190156").
        // Searching with the trimmed value ("4132190156") would always miss,
        // resulting in shipping_code being undefined → null.
        const originalOrderPo = order.order_po;
        const selectedShippingOption = currentOption?.allOptions?.find(
          (option: any) => option.order_po === originalOrderPo
        )?.selectedOption;
        // Fall back to the shipping_code already persisted in the order (Redux)
        // if allOptions does not have a match for this order.
        // Priority mirrors SelectShippingOption.handleOptionChange:
        //   1. selectedOption.id  (numeric shipping option id)
        //   2. selectedOption.shipping_class_code  (string code like "GD")
        //   3. order.shipping_code persisted in Redux (set by the same handleOptionChange)
        const resolvedShippingCode =
          selectedShippingOption?.id ??
          selectedShippingOption?.shipping_class_code ??
          order.shipping_code ??
          null;

        return {
          ...order,
          order_po: poParts.length > 1 ? poParts[1] : order.order_po,
          shipping_code: resolvedShippingCode,
          order_key: order.order_key,
          order_items: order.order_items.map((item: any) => {
            if (!item.product_sku.startsWith("AP")) {
              return {
                product_qty: item.product_qty,
                product_sku: item.product_sku,
                product_cropping: item.product_cropping,
                product_guid: item.product_guid,
                product_image: {
                  pixel_width: item?.product_image?.pixel_width,
                  pixel_height: item?.product_image?.pixel_height,
                  product_url_file: item?.product_image?.product_url_file ?
                    item?.product_image?.product_url_file : item?.product_url_file,
                  product_url_thumbnail: item?.product_image?.product_url_thumbnail ?
                    item?.product_image?.product_url_thumbnail : item?.product_url_thumbnail,
                },
              };
            }
            return item;
          }),
        };
      });

      console.log("editedSubmittedOrders", editedSubmittedOrders);

      // ── Build fulfillment webhook_url for Squarespace orders ──────────────
      const sqConnection = companyInfo?.data?.connections?.find(
        (c: any) => c.name === "Squarespace" || c.name?.toLowerCase() === "squarespace"
      );
      let sqAccessToken = "";
      if (sqConnection?.data) {
        try {
          const sqData = typeof sqConnection.data === "string" ? JSON.parse(sqConnection.data) : sqConnection.data;
          sqAccessToken = sqData.token || sqData.access_token;
        } catch (e) {
          console.error("Error parsing Squarespace connection data", e);
        }
      }

      // ── Build fulfillment webhook_url for Wix orders ───────────────────────
      const wixConnection = companyInfo?.data?.connections?.find(
        (c: any) => c.name === "Wix" || c.name?.toLowerCase() === "wix"
      );
      let wixAccessToken = "";
      if (wixConnection?.data) {
        try {
          const wixData = typeof wixConnection.data === "string" ? JSON.parse(wixConnection.data) : wixConnection.data;
          wixAccessToken = wixData.access_token || wixData.token;
          console.log("Wix access token found for fulfillment:", !!wixAccessToken);
        } catch (e) {
          console.error("Error parsing Wix connection data", e);
        }
      }

      const accountKey = companyInfo?.data?.account_key;

      const ordersWithWebhook = editedSubmittedOrders.map((order: any) => {
        // ── Squarespace fulfillment ──
        const isSquarespace =
          order.source === "Squarespace" ||
          order.source?.toLowerCase() === "squarespace" ||
          order.order_po?.startsWith("SQ_");

        if (isSquarespace && sqAccessToken && accountKey) {
          const webhookUrl = `${BASE_URL}squarespace/fulfill-order?access_token=${encodeURIComponent(sqAccessToken)}&orderNumber=${encodeURIComponent(order.order_po)}&account_key=${encodeURIComponent(accountKey)}&orderId=${encodeURIComponent(order.custom_data_1)}`;
          console.log("Injecting Squarespace webhook_url for order:", order.order_po, "orderId:", order.custom_data_1);
          return { ...order, webhook_url: webhookUrl };
        }

        // ── Wix fulfillment ──
        const isWix =
          order.source === "Wix" ||
          order.source?.toLowerCase() === "wix" ||
          order.order_po?.startsWith("WIX_");

        if (isWix && wixAccessToken && accountKey) {
          const webhookUrl = `${BASE_URL}api/wix/fulfill-order?access_token=${encodeURIComponent(wixAccessToken)}&orderNumber=${encodeURIComponent(order.order_po)}&account_key=${encodeURIComponent(accountKey)}&orderId=${encodeURIComponent(order.order_key)}`;
          console.log("Injecting Wix webhook_url for order:", order.order_po);
          return { ...order, webhook_url: webhookUrl };
        }

        // ── TikTok Shop fulfillment ──
        const isTikTok =
          order.source === "tiktok" ||
          order.source?.toLowerCase() === "tiktok" ||
          order.order_po?.startsWith("TIKTOK_");

        if (isTikTok && accountKey && order.order_key) {
          // The webhook URL will be called by FinerWorks after printing with
          // tracking info appended as query params: trackingNumber & shipping_provider_id
          const webhookUrl = `${TIKTOK_BASE_URL}tiktok/fulfill-order?account_key=${encodeURIComponent(accountKey)}&order_id=${encodeURIComponent(order.order_key)}`;
          console.log("Injecting TikTok Shop webhook_url for order:", order.order_po, "order_id:", order.order_key);
          return { ...order, webhook_url: webhookUrl };
        }

        // ── eBay fulfillment ──
        const isEbay =
          order.source === "ebay" ||
          order.source?.toLowerCase() === "ebay" ||
          order.order_po?.toUpperCase().startsWith("EBAY_");

        const looksLikeUuid =
          typeof order.order_key === "string" &&
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(order.order_key.trim());

        const ebayOrderId =
          order.custom_data_1 ||
          (order.order_key && !looksLikeUuid ? order.order_key : "") ||
          (order.order_po ? String(order.order_po).replace(/^EBAY_?/i, "").replace(/^ebay#/i, "") : "") ||
          order.order_key;

        if (isEbay && accountKey && ebayOrderId) {
          // The webhook URL will be called by FinerWorks after printing with
          // tracking info appended as query params: trackingNumber & carrier
          const webhookUrl = `${BASE_URL}ebay/fulfill-order?account_key=${encodeURIComponent(accountKey)}&order_id=${encodeURIComponent(ebayOrderId)}`;
          console.log("Injecting eBay webhook_url for order:", order.order_po, "order_id:", ebayOrderId);
          return { ...order, webhook_url: webhookUrl };
        }

        return order;
      });

      const payload = {
        validate_only: false,
        orders: ordersWithWebhook.map((order: any) => ({ ...order, order_key: null })),
        account_key: companyInfo?.data?.account_key,
        accountId: companyInfo?.data?.account_id,
        // Only include payment_token if credits don't cover the full amount
        ...(isFullyCoveredByCredits ? {} : { payment_token: isInvoice ? "invoice" : token?.token }),
      }

      setHasAttemptedSubmit(true);
      dispatch(submitOrders(payload));
      dispatch(updateSubmitedOrders(checkedOrders));
    }

  };

  useEffect(() => {
    // Only process if we actually attempted to submit orders
    if (!hasAttemptedSubmit) return;

    if (submitStatus === "succeeded") {
      setIsLoading(false);
      setHasAttemptedSubmit(false);

      notificationApi.success({
        message: "Payment Successful",
        description: isFullyCoveredByCredits
          ? "Your order has been processed using account credits."
          : "Payment has been successfully processed.",
      });

      // DON'T reset submitStatus here - let Confirmation page see it and handle it
      // Navigate to confirmation page
      navigate("/confirmation");
    } else if (submitStatus === "failed") {
      setIsLoading(false);
      setHasAttemptedSubmit(false);

      // Parse error to show specific messages
      let errorMessage = "An error occurred while submitting your order.";
      let errorDescription = "";

      try {
        // Check if it's a duplicate order error
        const errorData = typeof submitError === 'string' ? JSON.parse(submitError) : submitError;

        if (errorData?.message?.ModelState) {
          const modelState = errorData.message.ModelState;
          // Check for duplicate order message
          const duplicateKey = Object.keys(modelState).find(key =>
            modelState[key]?.some((msg: string) => msg.includes("Duplicate order_po"))
          );

          if (duplicateKey) {
            const duplicateMessage = modelState[duplicateKey].find((msg: string) =>
              msg.includes("Duplicate order_po")
            );
            errorMessage = "Duplicate Order Detected";
            errorDescription = duplicateMessage || "This order has already been submitted. Please delete the duplicate order and try again.";
          }
        } else if (errorData?.message?.Message) {
          errorDescription = errorData.message.Message;
        } else if (typeof errorData?.message === 'string') {
          errorDescription = errorData.message;
        }
      } catch (e) {
        // If parsing fails, use generic message
        console.log("Error parsing submit error:", e);
      }

      // Show error notification with specific message
      notificationApi.error({
        message: errorMessage,
        description: errorDescription || "Please try again or contact support if the issue persists.",
        duration: 8, // Show longer for important errors
      });

      // DON'T reset submitStatus here - let Confirmation page see it and show error state
      // Navigate to confirmation page which will show the failure status
      navigate("/confirmation");
    }
  }, [submitStatus, submitError, dispatch, notificationApi, isFullyCoveredByCredits, hasAttemptedSubmit, navigate]);


  return (
    <div>
      <LoadingOverlay isLoading={isLoading} message={isFullyCoveredByCredits ? "Processing with Credits..." : "Processing Payment..."} />
      {/* Don't show token loading overlay if credits cover the full amount */}
      <LoadingOverlay isLoading={isTokenLoading && !isLoading && !isFullyCoveredByCredits} message="Setting up payment details..." />
      <div className="flex flex-wrap justify-center gap-4 mt-2">
        <Button
          key="submit"
          className={`max-md:w-6/12 w-[170px] md:mx-8 ${style.pay_button} ${isTokenLoading || isPayButtonDisabled ? style.disabled_button || 'opacity-50' : ''}`}
          size={"large"}
          onClick={() => proccessPayment(false)}
          disabled={isTokenLoading || isPayButtonDisabled}
        >
          {isTokenLoading ? "Setting Up..." : "Pay"}
        </Button>
        {companyInfo?.data?.enable_invoice_payment && (
          <Button
            key="invoice"
            className={`max-md:w-6/12 w-[170px] md:mx-8 ${style.pay_button} !bg-[#FFBF00] hover:!bg-[#e6ac00] !border-[#FFBF00] !text-black`}
            size={"large"}
            onClick={() => proccessPayment(true)}
          >
            Invoice Me
          </Button>
        )}
      </div>
    </div>
  );
}
