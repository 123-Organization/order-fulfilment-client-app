import React, { useEffect, useRef, useState } from "react";
import { useTheme } from "../context/ThemeContext";
import { Button, Tag, Modal } from "antd";
import { ReactSpreadsheetImport } from "react-spreadsheet-import";
import { useCookies } from "react-cookie";
import bigcommerce from "../assets/images/store-bigcommerce.svg";
import etsy from "../assets/images/store-etsy.svg";
import excel from "../assets/images/store-excel.svg";
import shopify from "../assets/images/store-shopify.svg";
import square from "../assets/images/store-square.svg";
import squarespace from "../assets/images/store-squarespace.svg";
import wix from "../assets/images/store-wix.svg";
import woocommerce from "../assets/images/store-woocommerce.svg";
import tiktok from "../tiktok-svgrepo-com.svg";
import ebay from "../assets/images/store-ebay.svg";
import bigcartel from "../assets/images/store-bigcartel.svg";
import { useLocation, useNavigate } from "react-router-dom";
import { ecommerceConnector } from "../store/features/ecommerceSlice";
import configs from "../config/configs";
import {
  updateCompanyInfo,
  updateWordpressConnectionId,
  setConnectionVerificationStatus,
  resetVerificationStatus,
  updateShopifyCredentials,
  updateShippoAccountKey,
} from "../store/features/companySlice";
import { useAppDispatch, useAppSelector } from "../store";
import { useNotificationContext } from "../context/NotificationContext";
import { updateApp, UploadOrdersExcel, fetchOrder } from "../store/features/orderSlice";
import { updateOpenSheet } from "../store/features/orderSlice";
// import { connectAdvanced } from "react-redux";
import SpreadSheet from "../components/SpreadSheet";
import PlatformSettingsModal from "../components/PlatformSettingsModal";
// Set to true when Shopify integration is fully ready
const SHOPIFY_ENABLED = true;
// Set to true when Etsy integration is fully ready
const ETSY_ENABLED = true;
// Set to true when Square integration is fully ready
const SQUARE_ENABLED = true;
const BASE_URL = configs.SERVER_BASE_URL;
const TIKTOK_BASE_URL = configs.TIKTOK_API_BASE_URL;

const TIKTOK_ENABLED = true;
const EBAY_ENABLED = true;
const BIGCARTEL_ENABLED = true;


const images = [
  // ── Live integrations ──────────────────────────────────────────────────────
  { name: "Squarespace", img: squarespace },
  { name: "Wix", img: wix },
  { name: "WooCommerce", img: woocommerce },
  { name: "Etsy", img: etsy },
  { name: "Square", img: square },
  { name: "Excel", img: excel },
  // ── Coming Soon ────────────────────────────────────────────────────────────
  { name: "Shopify", img: shopify },
  { name: "BigCommerce", img: bigcommerce },
  { name: "TikTok Shop", img: tiktok },
  { name: "eBay", img: ebay },
  { name: "Big Cartel", img: bigcartel },
];

export enum StepType {
  upload = "upload",
  selectSheet = "selectSheet",
  selectHeader = "selectHeader",
  matchColumns = "matchColumns",
  validateData = "validateData",
}

const Landing: React.FC = (): JSX.Element => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const BIGCOMMERCE_ENABLED = true;
  const ecommerceGetImportOrders = useAppSelector(
    (state) => state.Ecommerce.ecommerceGetImportOrders
  );
  const companyInfo = useAppSelector(
    (state) => state.company?.company_info?.data
  );
  const connectionVerificationStatus = useAppSelector(
    (state) => state.company?.connectionVerificationStatus
  );
  const [shopifyConnectionStatus, setShopifyConnectionStatus] = useState<'idle' | 'verifying' | 'connected' | 'disconnected'>('verifying');
  const [lastShopifyConnectionData, setLastShopifyConnectionData] = useState<string | null>(null);
  const [showShopifyConnectModal, setShowShopifyConnectModal] = useState<boolean>(false);
  const [shopifyShopDomain, setShopifyShopDomain] = useState<string>("");
  const [squarespaceConnectionStatus, setSquarespaceConnectionStatus] = useState<'idle' | 'verifying' | 'connected' | 'disconnected'>('verifying');
  const [lastSquarespaceConnectionData, setLastSquarespaceConnectionData] = useState<string | null>(null);
  const [wixConnectionStatus, setWixConnectionStatus] = useState<'idle' | 'verifying' | 'connected' | 'disconnected'>('verifying');
  const [lastWixConnectionData, setLastWixConnectionData] = useState<string | null>(null);

  // ── Square ─────────────────────────────────────────────────────────────────
  const [squareConnectionStatus, setSquareConnectionStatus] = useState<'idle' | 'verifying' | 'connected' | 'disconnected'>('verifying');
  const [lastSquareConnectionData, setLastSquareConnectionData] = useState<string | null>(null);

  // ── BigCommerce ────────────────────────────────────────────────────────────
  const [bigcommerceConnectionStatus, setBigcommerceConnectionStatus] = useState<'idle' | 'verifying' | 'connected' | 'disconnected'>('verifying');
  const [lastBigcommerceConnectionData, setLastBigcommerceConnectionData] = useState<string | null>(null);

  // ── TikTok Shop ───────────────────────────────────────────────────────────
  const [tiktokConnectionStatus, setTiktokConnectionStatus] = useState<'idle' | 'verifying' | 'connected' | 'disconnected'>('verifying');
  const [lastTiktokConnectionData, setLastTiktokConnectionData] = useState<string | null>(null);

  // ── eBay ───────────────────────────────────────────────────────────────────
  const [ebayConnectionStatus, setEbayConnectionStatus] = useState<'idle' | 'verifying' | 'connected' | 'disconnected'>('verifying');
  const [lastEbayConnectionData, setLastEbayConnectionData] = useState<string | null>(null);

  // ── Big Cartel ─────────────────────────────────────────────────────────────
  const [bigcartelConnectionStatus, setBigcartelConnectionStatus] = useState<'idle' | 'verifying' | 'connected' | 'disconnected'>('verifying');
  const [lastBigcartelConnectionData, setLastBigcartelConnectionData] = useState<string | null>(null);
  const [showTiktokConnectModal, setShowTiktokConnectModal] = useState<boolean>(false);
  const [tiktokDisconnecting, setTiktokDisconnecting] = useState<boolean>(false);

  // ── Order-sync toggle state ──────────────────────────────────────────────
  const [wixOrderSync, setWixOrderSync] = useState<boolean>(false);
  const [squarespaceOrderSync, setSquarespaceOrderSync] = useState<boolean>(false);
  const [shopifyOrderSync, setShopifyOrderSync] = useState<boolean>(false);
  const [ebayOrderSync, setEbayOrderSync] = useState<boolean>(false);
  const [wixOrderSyncLoading, setWixOrderSyncLoading] = useState<boolean>(false);
  const [squarespaceOrderSyncLoading, setSquarespaceOrderSyncLoading] = useState<boolean>(false);
  const [shopifyOrderSyncLoading, setShopifyOrderSyncLoading] = useState<boolean>(false);
  const [ebayOrderSyncLoading, setEbayOrderSyncLoading] = useState<boolean>(false);
  const [wixOrderSyncDisconnecting, setWixOrderSyncDisconnecting] = useState<boolean>(false);
  const [squarespaceOrderSyncDisconnecting, setSquarespaceOrderSyncDisconnecting] = useState<boolean>(false);
  const [shopifyOrderSyncDisconnecting, setShopifyOrderSyncDisconnecting] = useState<boolean>(false);
  const [ebayOrderSyncDisconnecting, setEbayOrderSyncDisconnecting] = useState<boolean>(false);

  // ── Wix install-first flow (unlisted app → shareable install link) ─────────
  const WIX_APP_INSTALL_URL = "https://wix.to/gCveMPg";
  const [showWixInstallModal, setShowWixInstallModal] = useState<boolean>(false);
  const [wixInstallClicked, setWixInstallClicked] = useState<boolean>(false);

  const startWixOAuth = () => {
    const accountKey = customerInfo?.data?.account_key;
    const returnUrl = `${window.location.origin}/`;
    window.location.href = `${BASE_URL}wix/oauth/start?account_key=${accountKey}&return_url=${encodeURIComponent(returnUrl)}`;
  };

  // ── Etsy / Shippo ──────────────────────────────────────────────────────────
  const [etsyConnectionStatus, setEtsyConnectionStatus] = useState<'idle' | 'verifying' | 'connected' | 'disconnected'>('verifying');
  const [lastEtsyConnectionData, setLastEtsyConnectionData] = useState<string | null>(null);
  const [showShippoConnectModal, setShowShippoConnectModal] = useState<boolean>(false);
  const [shippoLiveKey, setShippoLiveKey] = useState('');
  const [shippoTestKey, setShippoTestKey] = useState('');
  const [shippoConnecting, setShippoConnecting] = useState(false);
  // Two-phase connect: 'idle' → 'validating' → 'connecting' → done/error
  type ShippoConnectStep = 'idle' | 'validating' | 'connecting' | 'valid' | 'invalid' | 'error';
  const [shippoConnectStep, setShippoConnectStep] = useState<ShippoConnectStep>('idle');

  const [cookies] = useCookies(["Session", "AccountGUID"]);
  const order = useAppSelector((state) => state.order.orders);
  const opensheet = useAppSelector((state) => state.order.openSheet);
  console.log("companyInfo", companyInfo);
  console.log("ecommerceGetImportOrders", ecommerceGetImportOrders);
  const ecommerceDisconnectInfo = useAppSelector(
    (state) => state.Ecommerce.status
  );

  const ecommerceConnectorInfo = useAppSelector(
    (state) => state.Ecommerce.ecommerceConnectorInfo
  );
  console.log("ecommerceConnectorInfo", ecommerceConnectorInfo);

  const [openExcel, setOpenExcel] = useState<Boolean>(false);
  const customerInfo = useAppSelector((state) => state.Customer.customer_info);
  console.log("customerInfo", customerInfo);
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const typeValue = queryParams.get("type");
  const notificationApi = useNotificationContext();
  const appLunched = useAppSelector((state) => state.order.appLunched);

  console.log("islu", appLunched);

  console.log(location.pathname, typeValue);
  // const [isOpen, setOpenExcel] = useState<Boolean>(true);
  // Determines if modal is visible.
  const isOpen: boolean = true;
  console.log("order", order);

  // Called when flow is closed without reaching submit.
  function onClose() {
    setOpenExcel(false);
    dispatch(updateOpenSheet(false));
  }
  // Called after user completes the flow. Provides data array, where data keys matches your field keys.
  function onSubmit(data: any) {
    console.log("import", data);
    //  data.validData
    const postData = {
      accountId: customerInfo?.data?.account_id,
      payment_token: customerInfo?.data?.payment_profile_id,
      orders: [
        {
          order_po: data?.all[0].order_po,
          recipient: {
            first_name: data?.all[0].ship_first_name,
            last_name: data?.all[0].ship_last_name,
            company_name: data?.all[0].ship_company_name,
            address_1: data?.all[0].ship_address_1,
            address_2: data?.all[0].ship_address_2,
            address_3: "",
            city: data?.all[0].ship_city,
            state_code: data?.all[0].ship_state_code,
            province: data?.all[0].ship_province,
            zip_postal_code: data?.all[0].ship_zip,
            country_code: data?.all[0].ship_country_code,
            phone: data?.all[0].ship_phone,
            email: "dumdum@gmail.com",
            address_order_po: "",
          },
          order_items: [
            {
              product_qty: 1,
              product_sku: data?.all[0].product_sku,
              product_image_file_url:
                data?.all[0].product_image_file_url,
              product_thumb_url:
                data?.all[0].product_image_file_url,
              product_cropping: data?.all[0].product_cropping,
            },
          ],
          order_status: "Processing",
          shipping_code: data?.all[0].shipping_code,
          test_mode: false,
        },
      ],
    };
    dispatch(UploadOrdersExcel({ ...postData })).then(() => {
      if (customerInfo?.data?.account_id) {
        dispatch(fetchOrder(customerInfo?.data?.account_key));
      }
    });
  }

  // Disconnect notifications are now handled in DisconnectPlatformModal component
  // This useEffect has been removed to prevent duplicate notifications

  const fields = [
    {
      // Visible in table header and when matching columns.
      label: "order_po",
      // This is the key used for this field when we call onSubmit.
      key: "order_po",
      // Allows for better automatic column matching. Optional.
      alternateMatches: ["first name", "first"],
      // Used when editing and validating information.
      fieldType: {
        // There are 3 types - "input" / "checkbox" / "select".
        type: "input",
      },
      // Used in the first step to provide an example of what data is expected in this field. Optional.
      example: "Stephanie",
      // Can have multiple validations that are visible in Validation Step table.
      validations: [
        {
          // Can be "required" / "unique" / "regex"
          rule: "required",
          errorMessage: "Name is required",
          // There can be "info" / "warning" / "error" levels. Optional. Default "error".
          level: "error",
        },
      ],
    },
    {
      // Visible in table header and when matching columns.
      label: "ship_first_name",
      // This is the key used for this field when we call onSubmit.
      key: "ship_first_name",
      // Allows for better automatic column matching. Optional.
      // Used when editing and validating information.
      fieldType: {
        // There are 3 types - "input" / "checkbox" / "select".
        type: "input",
      },
      // Used in the first step to provide an example of what data is expected in this field. Optional.
      example: "We are working on",
      // Can have multiple validations that are visible in Validation Step table.
      validations: [
        {
          // Can be "required" / "unique" / "regex"
          rule: "required",
          errorMessage: "Pitch is required",
          // There can be "info" / "warning" / "error" levels. Optional. Default "error".
          level: "error",
        },
      ],
    },
    {
      // Visible in table header and when matching columns.
      label: "ship_last_name",
      // This is the key used for this field when we call onSubmit.
      key: "ship_last_name",
      // Allows for better automatic column matching. Optional.
      alternateMatches: ["states"],
      // Used when editing and validating information.
      fieldType: {
        // There are 3 types - "input" / "checkbox" / "select".
        type: "input",
      },
      // Used in the first step to provide an example of what data is expected in this field. Optional.
      example: "In Progress",
      // Can have multiple validations that are visible in Validation Step table.
      validations: [
        //  {
        //    // Can be "required" / "unique" / "regex"
        //   //  rule: "required",
        //   //  errorMessage: "Name is required",
        //    // There can be "info" / "warning" / "error" levels. Optional. Default "error".
        //   //  level: "error"
        //  }
      ],
    },
    {
      // Visible in table header and when matching columns.
      label: "ship_company_name",
      // This is the key used for this field when we call onSubmit.
      key: "ship_company_name",
      // Allows for better automatic column matching. Optional.
      alternateMatches: ["first name", "first"],
      // Used when editing and validating information.
      fieldType: {
        // There are 3 types - "input" / "checkbox" / "select".
        type: "input",
      },
      // Used in the first step to provide an example of what data is expected in this field. Optional.
      example: "Identified",
      // Can have multiple validations that are visible in Validation Step table.
      validations: [
        //  {
        //    // Can be "required" / "unique" / "regex"
        //    rule: "required",
        //    errorMessage: "Name is required",
        //    // There can be "info" / "warning" / "error" levels. Optional. Default "error".
        //    level: "error"
        //  }
      ],
    },
    {
      // Visible in table header and when matching columns.
      label: "ship_address_1",
      // This is the key used for this field when we call onSubmit.
      key: "ship_address_1",
      // Allows for better automatic column matching. Optional.
      alternateMatches: ["first name", "first"],
      // Used when editing and validating information.
      fieldType: {
        // There are 3 types - "input" / "checkbox" / "select".
        type: "input",
      },
      // Used in the first step to provide an example of what data is expected in this field. Optional.
      example: "Stephanie",
      // Can have multiple validations that are visible in Validation Step table.
      validations: [
        {
          // Can be "required" / "unique" / "regex"
          rule: "required",
          errorMessage: "Name is required",
          // There can be "info" / "warning" / "error" levels. Optional. Default "error".
          level: "error",
        },
      ],
    },
    {
      // Visible in table header and when matching columns.
      label: "ship_address_2",
      // This is the key used for this field when we call onSubmit.
      key: "ship_address_2",
      // Allows for better automatic column matching. Optional.
      alternateMatches: ["first name", "first"],
      // Used when editing and validating information.
      fieldType: {
        // There are 3 types - "input" / "checkbox" / "select".
        type: "input",
      },
      // Used in the first step to provide an example of what data is expected in this field. Optional.
      example: "Stephanie",
      // Can have multiple validations that are visible in Validation Step table.
      validations: [] // Empty array means no validations required
    },
    {
      // Visible in table header and when matching columns.
      label: "ship_city",
      // This is the key used for this field when we call onSubmit.
      key: "ship_city",
      // Allows for better automatic column matching. Optional.
      alternateMatches: ["first name", "first"],
      // Used when editing and validating information.
      fieldType: {
        // There are 3 types - "input" / "checkbox" / "select".
        type: "input",
      },
      // Used in the first step to provide an example of what data is expected in this field. Optional.
      example: "Stephanie",
      // Can have multiple validations that are visible in Validation Step table.
      validations: [
        {
          // Can be "required" / "unique" / "regex"
          rule: "required",
          errorMessage: "Name is required",
          // There can be "info" / "warning" / "error" levels. Optional. Default "error".
          level: "error",
        },
      ],
    },
    {
      // Visible in table header and when matching columns.
      label: "ship_state_code",
      // This is the key used for this field when we call onSubmit.
      key: "ship_state_code",
      // Allows for better automatic column matching. Optional.
      alternateMatches: ["first name", "first"],
      // Used when editing and validating information.
      fieldType: {
        // There are 3 types - "input" / "checkbox" / "select".
        type: "input",
      },
      // Used in the first step to provide an example of what data is expected in this field. Optional.
      example: "Stephanie",
      // Can have multiple validations that are visible in Validation Step table.
      validations: [
        {
          // Can be "required" / "unique" / "regex"
          rule: "required",
          errorMessage: "Name is required",
          // There can be "info" / "warning" / "error" levels. Optional. Default "error".
          level: "error",
        },
      ],
    },
    {
      // Visible in table header and when matching columns.
      label: "ship_province",
      // This is the key used for this field when we call onSubmit.
      key: "ship_province",
      // Allows for better automatic column matching. Optional.
      alternateMatches: ["first name", "first"],
      // Used when editing and validating information.
      fieldType: {
        // There are 3 types - "input" / "checkbox" / "select".
        type: "input",
      },
      // Used in the first step to provide an example of what data is expected in this field. Optional.
      example: "Stephanie",
      // Can have multiple validations that are visible in Validation Step table.
      validations: [] // Empty array means no validations required
    },
    {
      // Visible in table header and when matching columns.
      label: "ship_zip",
      // This is the key used for this field when we call onSubmit.
      key: "ship_zip",
      // Allows for better automatic column matching. Optional.
      alternateMatches: ["first name", "first"],
      // Used when editing and validating information.
      fieldType: {
        // There are 3 types - "input" / "checkbox" / "select".
        type: "input",
      },
      // Used in the first step to provide an example of what data is expected in this field. Optional.
      example: "Stephanie",
      // Can have multiple validations that are visible in Validation Step table.
      validations: [
        {
          // Can be "required" / "unique" / "regex"
          rule: "required",
          errorMessage: "Name is required",
          // There can be "info" / "warning" / "error" levels. Optional. Default "error".
          level: "error",
        },
      ],
    },
    {
      // Visible in table header and when matching columns.
      label: "ship_phone",
      // This is the key used for this field when we call onSubmit.
      key: "ship_phone",
      // Allows for better automatic column matching. Optional.
      alternateMatches: ["first name", "first"],
      // Used when editing and validating information.
      fieldType: {
        // There are 3 types - "input" / "checkbox" / "select".
        type: "input",
      },
      // Used in the first step to provide an example of what data is expected in this field. Optional.
      example: "Stephanie",
      // Can have multiple validations that are visible in Validation Step table.
      validations: [
        {
          // Can be "required" / "unique" / "regex"
          rule: "required",
          errorMessage: "Name is required",
          // There can be "info" / "warning" / "error" levels. Optional. Default "error".
          level: "error",
        },
      ],
    },
    {
      // Visible in table header and when matching columns.
      label: "ship_country_code",
      // This is the key used for this field when we call onSubmit.
      key: "ship_country_code",
      // Allows for better automatic column matching. Optional.
      alternateMatches: ["first name", "first"],
      // Used when editing and validating information.
      fieldType: {
        // There are 3 types - "input" / "checkbox" / "select".
        type: "input",
      },
      // Used in the first step to provide an example of what data is expected in this field. Optional.
      example: "Stephanie",
      // Can have multiple validations that are visible in Validation Step table.
      validations: [
        {
          // Can be "required" / "unique" / "regex"
          rule: "required",
          errorMessage: "Name is required",
          // There can be "info" / "warning" / "error" levels. Optional. Default "error".
          level: "error",
        },
      ],
    },
    {
      // Visible in table header and when matching columns.
      label: "product_qty",
      // This is the key used for this field when we call onSubmit.
      key: "product_qty",
      // Allows for better automatic column matching. Optional.
      alternateMatches: ["first name", "first"],
      // Used when editing and validating information.
      fieldType: {
        // There are 3 types - "input" / "checkbox" / "select".
        type: "input",
      },
      // Used in the first step to provide an example of what data is expected in this field. Optional.
      example: "Stephanie",
      // Can have multiple validations that are visible in Validation Step table.
      validations: [
        {
          // Can be "required" / "unique" / "regex"
          rule: "required",
          errorMessage: "Name is required",
          // There can be "info" / "warning" / "error" levels. Optional. Default "error".
          level: "error",
        },
      ],
    },
    {
      // Visible in table header and when matching columns.
      label: "product_sku",
      // This is the key used for this field when we call onSubmit.
      key: "product_sku",
      // Allows for better automatic column matching. Optional.
      alternateMatches: ["first name", "first"],
      // Used when editing and validating information.
      fieldType: {
        // There are 3 types - "input" / "checkbox" / "select".
        type: "input",
      },
      // Used in the first step to provide an example of what data is expected in this field. Optional.
      example: "Stephanie",
      // Can have multiple validations that are visible in Validation Step table.
      validations: [
        {
          // Can be "required" / "unique" / "regex"
          rule: "required",
          errorMessage: "Name is required",
          // There can be "info" / "warning" / "error" levels. Optional. Default "error".
          level: "error",
        },
      ],
    },
    {
      // Visible in table header and when matching columns.
      label: "shipping_code",
      // This is the key used for this field when we call onSubmit.
      key: "shipping_code",
      // Allows for better automatic column matching. Optional.
      alternateMatches: ["first name", "first"],
      // Used when editing and validating information.
      fieldType: {
        // There are 3 types - "input" / "checkbox" / "select".
        type: "input",
      },
      // Used in the first step to provide an example of what data is expected in this field. Optional.
      example: "Stephanie",
      // Can have multiple validations that are visible in Validation Step table.
      validations: [
        {
          // Can be "required" / "unique" / "regex"
          rule: "required",
          errorMessage: "Name is required",
          // There can be "info" / "warning" / "error" levels. Optional. Default "error".
          level: "error",
        },
      ],
    },
    {
      // Visible in table header and when matching columns.
      label: "product_thumb_url",
      // This is the key used for this field when we call onSubmit.
      key: "product_thumb_url",
      // Allows for better automatic column matching. Optional.
      alternateMatches: ["first name", "first"],
      // Used when editing and validating information.
      fieldType: {
        // There are 3 types - "input" / "checkbox" / "select".
        type: "input",
      },
      // Used in the first step to provide an example of what data is expected in this field. Optional.
      example: "Stephanie",
      // Can have multiple validations that are visible in Validation Step table.
      validations: [
        {
          // Can be "required" / "unique" / "regex"
          rule: "required",
          errorMessage: "Name is required",
          // There can be "info" / "warning" / "error" levels. Optional. Default "error".
          level: "error",
        },
      ],
    },
    {
      // Visible in table header and when matching columns.
      label: "product_image_file_url",
      // This is the key used for this field when we call onSubmit.
      key: "product_image_file_url",
      // Allows for better automatic column matching. Optional.
      alternateMatches: ["first name", "first"],
      // Used when editing and validating information.
      fieldType: {
        // There are 3 types - "input" / "checkbox" / "select".
        type: "input",
      },
      // Used in the first step to provide an example of what data is expected in this field. Optional.
      example: "Stephanie",
      // Can have multiple validations that are visible in Validation Step table.
      validations: [
        {
          // Can be "required" / "unique" / "regex"
          rule: "required",
          errorMessage: "Name is required",
          // There can be "info" / "warning" / "error" levels. Optional. Default "error".
          level: "error",
        },
      ],
    },
    {
      // Visible in table header and when matching columns.
      label: "product_cropping",
      // This is the key used for this field when we call onSubmit.
      key: "product_cropping",
      // Allows for better automatic column matching. Optional.
      alternateMatches: ["first name", "first"],
      // Used when editing and validating information.
      fieldType: {
        // There are 3 types - "input" / "checkbox" / "select".
        type: "input",
      },
      // Used in the first step to provide an example of what data is expected in this field. Optional.
      example: "Stephanie",
      // Can have multiple validations that are visible in Validation Step table.
      validations: [
        {
          // Can be "required" / "unique" / "regex"
          rule: "required",
          errorMessage: "Name is required",
          // There can be "info" / "warning" / "error" levels. Optional. Default "error".
          level: "error",
        },
      ],
    },
  ] as const;
  const importData = (imgname: string) => {
    // Check for platforms that are not yet available (including Shopify/Etsy/Square when disabled)
    const availablePlatforms = ["WooCommerce", "Excel", "Squarespace", "Wix"];
    if (BIGCOMMERCE_ENABLED) {
      availablePlatforms.push("BigCommerce");
    }
    if (SHOPIFY_ENABLED) {
      availablePlatforms.push("Shopify");
    }
    if (ETSY_ENABLED) {
      availablePlatforms.push("Etsy");
    }
    if (SQUARE_ENABLED) {
      availablePlatforms.push("Square");
    }
    if (TIKTOK_ENABLED) {
      availablePlatforms.push("TikTok Shop");
    }
    if (EBAY_ENABLED) {
      availablePlatforms.push("eBay");
    }
    if (BIGCARTEL_ENABLED) {
      availablePlatforms.push("Big Cartel");
    }

    if (imgname && !availablePlatforms.includes(imgname)) {
      notificationApi.warning({
        message: "Coming Soon",
        description: "This platform is under development ",
      });
      return;
    }
    if (cookies.AccountGUID && imgname === "Excel") {
      setOpenExcel(true);
    } else if (!cookies.AccountGUID && imgname === "Excel") {
      window.location.href = `https://finerworks.com/login.aspx?mode=login&returnurl=${window.location.href}`;
      return;
    }
    console.log("imgname", imgname);
    if (imgname === "WooCommerce") {
      // Check if user is logged in first
      if (!customerInfo?.data?.account_key && !cookies.AccountGUID) {
        window.location.href = `https://finerworks.com/login.aspx?mode=login&returnurl=${window.location.href}`;
        return;
      }

      // If already connected, navigate to import filter
      // Otherwise connect to ecommerce
      if (connectionVerificationStatus === 'connected') {
        navigate("/importfilter?type=WooCommerce");
      } else if (customerInfo?.data?.user_profile_complete === true) {
        // Log the parameters to verify they're correct
        console.log(
          "Connecting to WooCommerce with key:",
          customerInfo?.data?.account_key
        );

        dispatch(
          ecommerceConnector({
            account_key: customerInfo?.data?.account_key,
          })
        );
      } else {
        notificationApi.warning({
          message: "Please complete your profile",
          description: "Please complete your profile to connect to WooCommerce",
        });
      }
    }

    // Shopify integration
    if (imgname === "Shopify") {
      // Check if Shopify is enabled
      if (!SHOPIFY_ENABLED) {
        notificationApi.warning({
          message: "Coming Soon",
          description: "This platform is under development",
        });
        return;
      }

      // Check if user is logged in first
      if (!customerInfo?.data?.account_key && !cookies.AccountGUID) {
        window.location.href = `https://finerworks.com/login.aspx?mode=login&returnurl=${window.location.href}`;
        return;
      }

      // If already connected, navigate to import filter
      if (shopifyConnectionStatus === 'connected') {
        navigate("/importfilter?type=Shopify");
      } else if (customerInfo?.data?.user_profile_complete === true) {
        setShowShopifyConnectModal(true);
      } else {
        notificationApi.warning({
          message: "Please complete your profile",
          description: "Please complete your profile to connect to Shopify",
        });
      }
    }

    // Squarespace integration
    if (imgname === "Squarespace") {
      // Check if user is logged in first
      if (!customerInfo?.data?.account_key && !cookies.AccountGUID) {
        window.location.href = `https://finerworks.com/login.aspx?mode=login&returnurl=${window.location.href}`;
        return;
      }

      // If already connected, navigate to import filter
      if (squarespaceConnectionStatus === 'connected') {
        navigate("/importfilter?type=Squarespace");
      } else if (customerInfo?.data?.user_profile_complete === true) {
        const accountKey = customerInfo?.data?.account_key;
        // return_url tells the backend where to redirect the user after OAuth completes
        const returnUrl = `${window.location.origin}/`;
        window.location.href = `${BASE_URL}squarespace/auth?account_key=${accountKey}&return_url=${encodeURIComponent(returnUrl)}`;
      } else {
        notificationApi.warning({
          message: "Please complete your profile",
          description: "Please complete your profile to connect to Squarespace",
        });
      }
    }

    // Wix integration
    if (imgname === "Wix") {
      // Check if user is logged in first
      if (!customerInfo?.data?.account_key && !cookies.AccountGUID) {
        window.location.href = `https://finerworks.com/login.aspx?mode=login&returnurl=${window.location.href}`;
        return;
      }

      // If already connected, navigate to import filter
      if (wixConnectionStatus === 'connected') {
        navigate("/importfilter?type=Wix");
      } else if (customerInfo?.data?.user_profile_complete === true) {
        // Not connected yet → first ask the user to install the (unlisted) Wix app,
        // then continue with the normal OAuth flow from the modal.
        setWixInstallClicked(false);
        setShowWixInstallModal(true);
      } else {
        notificationApi.warning({
          message: "Please complete your profile",
          description: "Please complete your profile to connect to Wix",
        });
      }
    }

    // Etsy / Shippo integration
    if (imgname === "Etsy") {
      if (!customerInfo?.data?.account_key && !cookies.AccountGUID) {
        window.location.href = `https://finerworks.com/login.aspx?mode=login&returnurl=${window.location.href}`;
        return;
      }
      if (etsyConnectionStatus === 'connected') {
        navigate("/importfilter?type=Etsy");
      } else if (customerInfo?.data?.user_profile_complete === true) {
        setShippoLiveKey('');
        setShippoTestKey('');
        setShowShippoConnectModal(true);
      } else {
        notificationApi.warning({
          message: "Please complete your profile",
          description: "Please complete your profile to connect to Etsy",
        });
      }
    }

    // Square integration
    if (imgname === "Square") {
      const accountKeyToUse = customerInfo?.data?.account_key || cookies.AccountGUID;
      console.log("=== SQUARE CLICK ===");
      console.log("accountKeyToUse:", accountKeyToUse);
      console.log("squareConnectionStatus:", squareConnectionStatus);
      console.log("user_profile_complete:", customerInfo?.data?.user_profile_complete);

      if (!accountKeyToUse) {
        window.location.href = `https://finerworks.com/login.aspx?mode=login&returnurl=${window.location.href}`;
        return;
      }
      if (squareConnectionStatus === 'connected') {
        navigate("/importfilter?type=Square");
      } else if (accountKeyToUse) {
        // Initiate Square OAuth — backend redirects the user through Square's OAuth flow
        const redirectUrl = `${BASE_URL}square/auth?account_key=${accountKeyToUse}`;
        console.log("Redirecting to Square OAuth:", redirectUrl);
        window.location.href = redirectUrl;
      } else {
        notificationApi.warning({
          message: "Please complete your profile",
          description: "Please complete your profile to connect to Square",
        });
      }
    }

    // BigCommerce integration
    if (imgname === "BigCommerce") {
      // Check if BigCommerce is enabled
      if (!BIGCOMMERCE_ENABLED) {
        notificationApi.warning({
          message: "Coming Soon",
          description: "This platform is under development",
        });
        return;
      }

      const accountKeyToUse = customerInfo?.data?.account_key || cookies.AccountGUID;
      if (!accountKeyToUse) {
        window.location.href = `https://finerworks.com/login.aspx?mode=login&returnurl=${window.location.href}`;
        return;
      }
      if (bigcommerceConnectionStatus === 'connected') {
        navigate("/importfilter?type=BigCommerce");
      } else if (accountKeyToUse) {
        const returnUrl = `${window.location.origin}/`;
        const redirectUrl = `${BASE_URL}bigcommerce/auth?account_key=${accountKeyToUse}&return_url=${encodeURIComponent(returnUrl)}`;
        console.log("Redirecting to BigCommerce OAuth:", redirectUrl);
        window.location.href = redirectUrl;
      } else {
        notificationApi.warning({
          message: "Please complete your profile",
          description: "Please complete your profile to connect to BigCommerce",
        });
      }
    }

    // TikTok Shop integration
    if (imgname === "TikTok Shop") {
      if (!TIKTOK_ENABLED) {
        notificationApi.warning({
          message: "Coming Soon",
          description: "This platform is under development",
        });
        return;
      }

      if (!customerInfo?.data?.account_key && !cookies.AccountGUID) {
        window.location.href = `https://finerworks.com/login.aspx?mode=login&returnurl=${window.location.href}`;
        return;
      }

      if (tiktokConnectionStatus === 'connected') {
        navigate("/importfilter?type=TikTokShop");
      } else if (customerInfo?.data?.user_profile_complete === true) {
        // Show the TikTok connect modal which explains the OAuth flow
        setShowTiktokConnectModal(true);
      } else {
        notificationApi.warning({
          message: "Please complete your profile",
          description: "Please complete your profile to connect to TikTok Shop",
        });
      }
    }

    // eBay integration
    if (imgname === "eBay") {
      if (!EBAY_ENABLED) {
        notificationApi.warning({
          message: "Coming Soon",
          description: "This platform is under development",
        });
        return;
      }

      const accountKeyToUse = customerInfo?.data?.account_key || cookies.AccountGUID;
      if (!accountKeyToUse) {
        window.location.href = `https://account.finerworks.com/login?ReturnUrl=${encodeURIComponent(window.location.href)}`;
        return;
      }
      if (ebayConnectionStatus === 'connected') {
        navigate("/importfilter?type=eBay");
      } else if (accountKeyToUse) {
        const returnUrl = `${window.location.origin}/`;
        const redirectUrl = `${BASE_URL}ebay/auth?account_key=${accountKeyToUse}&return_url=${encodeURIComponent(returnUrl)}`;
        console.log("Redirecting to eBay OAuth:", redirectUrl);
        window.location.href = redirectUrl;
      } else {
        notificationApi.warning({
          message: "Please complete your profile",
          description: "Please complete your profile to connect to eBay",
        });
      }
    }

    // Big Cartel integration
    if (imgname === "Big Cartel") {
      if (!BIGCARTEL_ENABLED) {
        notificationApi.warning({
          message: "Coming Soon",
          description: "This platform is under development",
        });
        return;
      }

      const accountKeyToUse = customerInfo?.data?.account_key || cookies.AccountGUID;
      if (!accountKeyToUse) {
        window.location.href = `https://account.finerworks.com/login?ReturnUrl=${encodeURIComponent(window.location.href)}`;
        return;
      }
      if (bigcartelConnectionStatus === 'connected') {
        navigate("/importfilter?type=BigCartel");
      } else if (accountKeyToUse) {
        const returnUrl = `${window.location.origin}/`;
        const redirectUrl = `${BASE_URL}bigcartel/auth?account_key=${accountKeyToUse}&return_url=${encodeURIComponent(returnUrl)}`;
        console.log("Redirecting to Big Cartel OAuth:", redirectUrl);
        window.location.href = redirectUrl;
      } else {
        notificationApi.warning({
          message: "Please complete your profile",
          description: "Please complete your profile to connect to Big Cartel",
        });
      }
    }
  };
  // ── Squarespace: status is derived from companyInfo.connections (see useEffect below) ──

  useEffect(() => {
    dispatch(updateApp(false));
  }, [dispatch]);

  // Check if user is returning from Shopify or Squarespace auth
  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const type = queryParams.get('type');
    const connected = queryParams.get('connected');
    const error = queryParams.get('error');

    if (type === 'shopify') {
      if (connected === 'true') {
        setShopifyConnectionStatus('connected');
        notificationApi.success({
          message: 'Shopify Connected',
          description: 'Your Shopify store has been successfully connected!',
        });
      } else if (error) {
        setShopifyConnectionStatus('disconnected');
        notificationApi.error({
          message: 'Shopify Connection Failed',
          description: 'Failed to connect to your Shopify store. Please try again.',
        });
      }
    }

    if (type === 'squarespace') {
      if (connected === 'true') {
        setSquarespaceConnectionStatus('connected');
        notificationApi.success({
          message: 'Squarespace Connected',
          description: 'Your Squarespace store has been successfully connected!',
        });
      } else if (error) {
        setSquarespaceConnectionStatus('disconnected');
        notificationApi.error({
          message: 'Squarespace Connection Failed',
          description: 'Failed to connect to your Squarespace store. Please try again.',
        });
      }
    }

    if (type === 'wix') {
      if (connected === 'true') {
        setWixConnectionStatus('connected');
        notificationApi.success({
          message: 'Wix Connected',
          description: 'Your Wix store has been successfully connected!',
        });
      } else if (error) {
        setWixConnectionStatus('disconnected');
        notificationApi.error({
          message: 'Wix Connection Failed',
          description: 'Failed to connect to your Wix store. Please try again.',
        });
      }
    }

    if (type === 'square') {
      if (connected === 'true') {
        setSquareConnectionStatus('connected');
        notificationApi.success({
          message: 'Square Connected',
          description: 'Your Square store has been successfully connected!',
        });
      } else if (error) {
        setSquareConnectionStatus('disconnected');
        notificationApi.error({
          message: 'Square Connection Failed',
          description: 'Failed to connect to your Square store. Please try again.',
        });
      }
    }

    if (type === 'bigcommerce') {
      if (connected === 'true') {
        setBigcommerceConnectionStatus('connected');
        notificationApi.success({
          message: 'BigCommerce Connected',
          description: 'Your BigCommerce store has been successfully connected!',
        });
      } else if (error) {
        setBigcommerceConnectionStatus('disconnected');
        notificationApi.error({
          message: 'BigCommerce Connection Failed',
          description: 'Failed to connect to your BigCommerce store. Please try again.',
        });
      }
    }

    if (type === 'tiktok') {
      if (connected === 'true') {
        setTiktokConnectionStatus('connected');
        notificationApi.success({
          message: 'TikTok Shop Connected',
          description: 'Your TikTok Shop seller account has been successfully connected!',
        });
      } else if (error) {
        setTiktokConnectionStatus('disconnected');
        notificationApi.error({
          message: 'TikTok Shop Connection Failed',
          description: 'Failed to connect to your TikTok Shop account. Please try again.',
        });
      }
    }

    if (type === 'ebay') {
      if (connected === 'true') {
        setEbayConnectionStatus('connected');
        notificationApi.success({
          message: 'eBay Connected',
          description: 'Your eBay store has been successfully connected!',
        });
      } else if (error) {
        setEbayConnectionStatus('disconnected');
        notificationApi.error({
          message: 'eBay Connection Failed',
          description: 'Failed to connect to your eBay store. Please try again.',
        });
      }
    }

    if (type === 'bigcartel') {
      if (connected === 'true') {
        setBigcartelConnectionStatus('connected');
        notificationApi.success({
          message: 'Big Cartel Connected',
          description: 'Your Big Cartel store has been successfully connected!',
        });
      } else if (error) {
        setBigcartelConnectionStatus('disconnected');
        notificationApi.error({
          message: 'Big Cartel Connection Failed',
          description: 'Failed to connect to your Big Cartel store. Please try again.',
        });
      }
    }
  }, [location.search, notificationApi]);

  // Initialize verification status if idle
  useEffect(() => {
    if (connectionVerificationStatus === 'idle') {
      dispatch(setConnectionVerificationStatus('verifying'));
    }
  }, [connectionVerificationStatus, dispatch]);

  /**
   * Safety-timeout fallback — if any platform is still 'verifying' after 8 s
   * (e.g. API error, slow network, or the identifier de-dupe guard blocked the
   * second update), resolve it to 'disconnected' so the spinner never hangs.
   */
  const connectionVerificationStatusRef = useRef(connectionVerificationStatus);
  useEffect(() => {
    connectionVerificationStatusRef.current = connectionVerificationStatus;
  }, [connectionVerificationStatus]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShopifyConnectionStatus(prev => prev === 'verifying' ? 'disconnected' : prev);
      setSquarespaceConnectionStatus(prev => prev === 'verifying' ? 'disconnected' : prev);
      setWixConnectionStatus(prev => prev === 'verifying' ? 'disconnected' : prev);
      setEtsyConnectionStatus(prev => prev === 'verifying' ? 'disconnected' : prev);
      setSquareConnectionStatus(prev => prev === 'verifying' ? 'disconnected' : prev);
      setBigcommerceConnectionStatus(prev => prev === 'verifying' ? 'disconnected' : prev);
      setTiktokConnectionStatus(prev => prev === 'verifying' ? 'disconnected' : prev);
      setEbayConnectionStatus(prev => prev === 'verifying' ? 'disconnected' : prev);
      setBigcartelConnectionStatus(prev => prev === 'verifying' ? 'disconnected' : prev);
      // Only resolve WooCommerce if still stuck — don't override an already-connected status
      if (connectionVerificationStatusRef.current === 'verifying') {
        dispatch(setConnectionVerificationStatus('disconnected'));
      }
    }, 8000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (ecommerceConnectorInfo.approval_url) {
      dispatch(
        updateCompanyInfo({
          connections: [
            {
              name: "WooCommerce",
              id: ecommerceConnectorInfo.approval_url,
              data: "",
            },
          ],
        })
      );
    }
  }, [ecommerceConnectorInfo, dispatch]);

  useEffect(() => {
    dispatch(updateCompanyInfo({}));
  }, [dispatch]);

  // Track the current connection data to detect changes
  const [lastConnectionData, setLastConnectionData] = useState<string | null>(null);

  useEffect(() => {
    if (companyInfo?.connections?.length) {
      console.log("All connections:", companyInfo.connections);

      // Handle WooCommerce connection
      const wooConnection = companyInfo.connections.find((conn: any) => conn.name === "WooCommerce");
      if (wooConnection) {
        let connectionId = wooConnection?.id;
        connectionId = connectionId.split("?")[0];
        console.log("WooCommerce connectionId", connectionId);
        dispatch(updateWordpressConnectionId(connectionId));

        if (wooConnection?.data) {
          try {
            // Parse the JSON string from the data field
            const parsedData = JSON.parse(wooConnection.data);
            console.log("WooCommerce parsedData", parsedData);

            // Check if the connection data has actually changed
            const currentDataString = JSON.stringify(parsedData);
            if (currentDataString !== lastConnectionData) {
              console.log("WooCommerce connection data changed, updating status...");
              setLastConnectionData(currentDataString);

              // Set verifying status first
              dispatch(setConnectionVerificationStatus('verifying'));

              // Add a delay to show verification state
              setTimeout(() => {
                // Check the isConnected property and set the button state accordingly
                const isConnected = parsedData.isConnected === true || parsedData.isConnected === "true";
                console.log("WooCommerce Final isConnected decision:", isConnected);

                // Update Redux state
                dispatch(setConnectionVerificationStatus(isConnected ? 'connected' : 'disconnected'));
              }, 1000); // 1 second delay to show "Verifying..." state
            } else {
              console.log("WooCommerce connection data unchanged, skipping verification");
            }

          } catch (error) {
            console.error("Error parsing WooCommerce connection data:", error);
            dispatch(setConnectionVerificationStatus('disconnected'));
          }
        } else {
          // No data available
          console.log("No WooCommerce connection data available");
          dispatch(setConnectionVerificationStatus('disconnected'));
        }
      } else {
        // No WooCommerce connection available
        console.log("No WooCommerce connection available");
        dispatch(setConnectionVerificationStatus('disconnected'));
      }

      // Handle Shopify connection
      const shopifyConnection = companyInfo.connections.find((conn: any) => conn.name === "Shopify");
      console.log("=== SHOPIFY CONNECTION CHECK ===");
      console.log("Shopify connection found?:", !!shopifyConnection);

      if (shopifyConnection) {
        console.log("Full Shopify connection object:", shopifyConnection);
        console.log("Shopify connection.id:", shopifyConnection.id);
        console.log("Shopify connection.data:", shopifyConnection.data);

        // Create a unique identifier for this connection state
        const connectionIdentifier = `${shopifyConnection.id}_${shopifyConnection.data || 'empty'}`;

        // Only process if this is a new/changed connection OR if we're still stuck on 'verifying'
        if (connectionIdentifier !== lastShopifyConnectionData || shopifyConnectionStatus === 'verifying') {
          console.log("Shopify connection changed or first load, processing...");
          setLastShopifyConnectionData(connectionIdentifier);

          // If connection exists with an ID (access token), it's connected
          if (shopifyConnection.id) {
            console.log("Setting Shopify to verifying...");
            setShopifyConnectionStatus('verifying');

            // Process the connection
            let isConnected = false;
            let shop = "";
            let access_token = shopifyConnection.id; // Use ID as access token by default

            // Try to parse data field if it exists
            if (shopifyConnection.data && shopifyConnection.data.trim() !== "") {
              try {
                const parsedData = JSON.parse(shopifyConnection.data);
                console.log("Shopify parsedData:", parsedData);

                // Check if explicitly disconnected, otherwise assume connected if data exists
                if (parsedData.isConnected === false || parsedData.isConnected === "false") {
                  isConnected = false;
                } else {
                  // If we have shop and access_token, or if isConnected is true, mark as connected
                  isConnected = true;
                }

                shop = parsedData.shop || "";
                access_token = parsedData.access_token || shopifyConnection.id;
              } catch (error) {
                console.error("Error parsing Shopify connection data:", error);
                // If parsing fails but connection exists, assume it's connected
                isConnected = true;
              }
            } else {
              // If no data field or empty, but connection exists, it's connected
              console.log("No Shopify data field, but connection exists with ID - marking as connected");
              isConnected = true;
            }

            console.log("Shopify Final isConnected decision:", isConnected);
            console.log("Shopify access_token to use:", access_token);
            console.log("Shopify shop to use:", shop);

            // Update state after a short delay
            setTimeout(() => {
              if (isConnected) {
                console.log("Setting Shopify status to CONNECTED");
                setShopifyConnectionStatus('connected');

                // Store Shopify credentials
                dispatch(updateShopifyCredentials({
                  shop: shop || "finerworks-dev-store.myshopify.com",
                  access_token: access_token
                }));

                // Read order_sync initial state from parsed data
                if (shopifyConnection.data && shopifyConnection.data.trim() !== "") {
                  try {
                    const pd = JSON.parse(shopifyConnection.data);
                    if (pd.order_sync !== undefined) {
                      setShopifyOrderSync(pd.order_sync === true || pd.order_sync === "true");
                    }
                  } catch (_) { }
                }
              } else {
                console.log("Setting Shopify status to DISCONNECTED (not connected)");
                setShopifyConnectionStatus('disconnected');
              }
            }, 1000);
          } else {
            console.log("Shopify connection exists but no ID - marking as disconnected");
            setShopifyConnectionStatus('disconnected');
          }
        } else {
          console.log("Shopify connection unchanged, skipping processing");
          console.log("Current status:", shopifyConnectionStatus);
        }
      } else {
        // No Shopify connection available — resolve immediately so the spinner doesn't linger
        console.log("No Shopify connection found in connections array");
        setLastShopifyConnectionData(null);
        setShopifyConnectionStatus('disconnected');
      }
      console.log("=== END SHOPIFY CONNECTION CHECK ===");

      // Handle Squarespace connection
      const squarespaceConnection = companyInfo.connections.find((conn: any) => conn.name === "Squarespace");
      console.log("=== SQUARESPACE CONNECTION CHECK ===");
      console.log("Squarespace connection found?:", !!squarespaceConnection);

      if (squarespaceConnection) {
        const sqIdentifier = `${squarespaceConnection.id || 'noid'}_${squarespaceConnection.data || 'nodata'}`;

        if (sqIdentifier !== lastSquarespaceConnectionData || squarespaceConnectionStatus === 'verifying') {
          console.log("Squarespace connection changed or first load, processing...");
          setLastSquarespaceConnectionData(sqIdentifier);

          if (squarespaceConnection.id) {
            // Has an access token — check data for explicit disconnect flag
            let isConnected = true;
            if (squarespaceConnection.data && squarespaceConnection.data.trim() !== "") {
              try {
                const parsed = JSON.parse(squarespaceConnection.data);
                console.log("Squarespace parsed data:", parsed);
                if (parsed.isConnected === false || parsed.isConnected === "false") {
                  isConnected = false;
                }
                // Read order_sync initial state
                if (parsed.order_sync !== undefined) {
                  setSquarespaceOrderSync(parsed.order_sync === true || parsed.order_sync === "true");
                }
              } catch (e) {
                console.error("Error parsing Squarespace data:", e);
              }
            }
            console.log("Squarespace isConnected:", isConnected);
            setSquarespaceConnectionStatus(isConnected ? 'connected' : 'disconnected');
          } else {
            console.log("Squarespace entry found but no id — disconnected");
            setSquarespaceConnectionStatus('disconnected');
          }
        } else {
          console.log("Squarespace connection unchanged, skipping processing");
        }
      } else {
        // No Squarespace connection — resolve immediately
        console.log("No Squarespace connection in connections array — disconnected");
        setLastSquarespaceConnectionData(null);
        setSquarespaceConnectionStatus('disconnected');
      }
      console.log("=== END SQUARESPACE CONNECTION CHECK ===");

      // Handle Wix connection
      const wixConnection = companyInfo.connections.find((conn: any) => conn.name === "Wix");
      console.log("=== WIX CONNECTION CHECK ===");
      console.log("Wix connection found?:", !!wixConnection);

      if (wixConnection) {
        const wixIdentifier = `${wixConnection.id || 'noid'}_${wixConnection.data || 'nodata'}`;

        if (wixIdentifier !== lastWixConnectionData || wixConnectionStatus === 'verifying') {
          console.log("Wix connection changed or first load, processing...");
          setLastWixConnectionData(wixIdentifier);

          if (wixConnection.id) {
            // Has an access token — check data for explicit disconnect flag
            let isConnected = true;
            if (wixConnection.data && wixConnection.data.trim() !== "") {
              try {
                const parsed = JSON.parse(wixConnection.data);
                console.log("Wix parsed data:", parsed);
                // Only mark disconnected if explicitly flagged — backend handles token refresh
                if (parsed.isConnected === false || parsed.isConnected === "false") {
                  isConnected = false;
                }
                // Read order_sync initial state
                if (parsed.order_sync !== undefined) {
                  setWixOrderSync(parsed.order_sync === true || parsed.order_sync === "true");
                }
              } catch (e) {
                console.error("Error parsing Wix data:", e);
              }
            }
            console.log("Wix isConnected:", isConnected);
            setWixConnectionStatus(isConnected ? 'connected' : 'disconnected');
          } else {
            console.log("Wix entry found but no id — disconnected");
            setWixConnectionStatus('disconnected');
          }
        } else {
          console.log("Wix connection unchanged, skipping processing");
        }
      } else {
        // No Wix connection — resolve immediately
        console.log("No Wix connection in connections array — disconnected");
        setLastWixConnectionData(null);
        setWixConnectionStatus('disconnected');
      }
      console.log("=== END WIX CONNECTION CHECK ===");

      // Handle Etsy / Shippo connection
      // The backend stores this connection under name "Shippo" (with id: null and keys in data)
      const etsyConnection = companyInfo.connections.find(
        (conn: any) => conn.name === 'Shippo' || conn.name === 'Etsy'
      );
      console.log('=== ETSY/SHIPPO CONNECTION CHECK ===');
      console.log('Shippo/Etsy connection found?:', !!etsyConnection, etsyConnection);

      if (etsyConnection) {
        // Use data field for identifier since id may be null
        const etsyIdentifier = `${etsyConnection.id || 'noid'}_${etsyConnection.data || 'nodata'}`;

        if (etsyIdentifier !== lastEtsyConnectionData || etsyConnectionStatus === 'verifying') {
          console.log('Shippo/Etsy connection changed or first load, processing...');
          setLastEtsyConnectionData(etsyIdentifier);

          let isConnected = false;

          // Check the data field for isConnected flag (id may be null — that's normal for Shippo)
          if (etsyConnection.data && etsyConnection.data.trim() !== '') {
            try {
              const parsed = JSON.parse(etsyConnection.data);
              console.log('Shippo parsed data:', parsed);
              // Consider connected if isConnected is explicitly true
              isConnected = parsed.isConnected === true || parsed.isConnected === 'true';
            } catch (e) {
              console.error('Error parsing Shippo/Etsy data:', e);
            }
          }

          if (isConnected) {
            // The Shippo orders API needs the FinerWorks account_key, not the Shippo key.
            // The backend uses it to look up the stored Shippo credentials.
            const fwAccountKey = customerInfo?.data?.account_key;
            if (fwAccountKey) {
              console.log('Dispatching Shippo account key (FW key):', fwAccountKey);
              dispatch(updateShippoAccountKey(fwAccountKey));
            }
          }

          console.log('Shippo/Etsy isConnected:', isConnected);
          setEtsyConnectionStatus(isConnected ? 'connected' : 'disconnected');
        } else {
          console.log('Shippo/Etsy connection unchanged, skipping processing');
        }
      } else {
        // No Etsy/Shippo connection — resolve immediately
        console.log('No Shippo/Etsy connection in connections array — disconnected');
        setLastEtsyConnectionData(null);
        setEtsyConnectionStatus('disconnected');
      }
      console.log('=== END ETSY/SHIPPO CONNECTION CHECK ===');

      // ── Handle Square connection ───────────────────────────────────────────
      const squareConnection = companyInfo.connections.find((conn: any) => conn.name === 'Square');
      console.log('=== SQUARE CONNECTION CHECK ===');
      console.log('Square connection found?:', !!squareConnection);

      if (squareConnection) {
        const sqIdentifier = `${squareConnection.id || 'noid'}_${squareConnection.data || 'nodata'}`;

        if (sqIdentifier !== lastSquareConnectionData || squareConnectionStatus === 'verifying') {
          console.log('Square connection changed or first load, processing...');
          setLastSquareConnectionData(sqIdentifier);

          if (squareConnection.id) {
            // Has an access token — check data for explicit disconnect flag
            let isConnected = true;
            if (squareConnection.data && squareConnection.data.trim() !== '') {
              try {
                const parsed = JSON.parse(squareConnection.data);
                console.log('Square parsed data:', parsed);
                if (parsed.isConnected === false || parsed.isConnected === 'false') {
                  isConnected = false;
                }
              } catch (e) {
                console.error('Error parsing Square data:', e);
              }
            }
            console.log('Square isConnected:', isConnected);
            setSquareConnectionStatus(isConnected ? 'connected' : 'disconnected');
          } else {
            console.log('Square entry found but no id — disconnected');
            setSquareConnectionStatus('disconnected');
          }
        } else {
          console.log('Square connection unchanged, skipping processing');
        }
      } else {
        // No Square connection — resolve immediately
        console.log('No Square connection in connections array — disconnected');
        setLastSquareConnectionData(null);
        setSquareConnectionStatus('disconnected');
      }
      console.log('=== END SQUARE CONNECTION CHECK ===');

      // ── Handle BigCommerce connection ───────────────────────────────────────
      const bigcommerceConnection = companyInfo.connections.find((conn: any) => conn.name === 'BigCommerce');
      console.log('=== BIGCOMMERCE CONNECTION CHECK ===');
      console.log('BigCommerce connection found?:', !!bigcommerceConnection);

      if (bigcommerceConnection) {
        const bcIdentifier = `${bigcommerceConnection.id || 'noid'}_${bigcommerceConnection.data || 'nodata'}`;

        if (bcIdentifier !== lastBigcommerceConnectionData || bigcommerceConnectionStatus === 'verifying') {
          console.log('BigCommerce connection changed or first load, processing...');
          setLastBigcommerceConnectionData(bcIdentifier);

          if (bigcommerceConnection.id) {
            // Has an access token — check data for explicit disconnect flag
            let isConnected = true;
            if (bigcommerceConnection.data && bigcommerceConnection.data.trim() !== '') {
              try {
                const parsed = JSON.parse(bigcommerceConnection.data);
                console.log('BigCommerce parsed data:', parsed);
                if (parsed.isConnected === false || parsed.isConnected === 'false') {
                  isConnected = false;
                }
              } catch (e) {
                console.error('Error parsing BigCommerce data:', e);
              }
            }
            console.log('BigCommerce isConnected:', isConnected);
            setBigcommerceConnectionStatus(isConnected ? 'connected' : 'disconnected');
          } else {
            console.log('BigCommerce entry found but no id — disconnected');
            setBigcommerceConnectionStatus('disconnected');
          }
        } else {
          console.log('BigCommerce connection unchanged, skipping processing');
        }
      } else {
        // No BigCommerce connection — resolve immediately
        console.log('No BigCommerce connection in connections array — disconnected');
        setLastBigcommerceConnectionData(null);
        setBigcommerceConnectionStatus('disconnected');
      }
      console.log('=== END BIGCOMMERCE CONNECTION CHECK ===');

      // ── Handle TikTok Shop connection ──────────────────────────────────────
      const tiktokConnection = companyInfo.connections.find((conn: any) => conn.name === 'TikTokShop' || conn.name === 'TikTok Shop');
      console.log('=== TIKTOK SHOP CONNECTION CHECK ===');
      console.log('TikTok Shop connection found?:', !!tiktokConnection);

      if (tiktokConnection) {
        const ttIdentifier = `${tiktokConnection.id || 'noid'}_${tiktokConnection.data || 'nodata'}`;

        if (ttIdentifier !== lastTiktokConnectionData || tiktokConnectionStatus === 'verifying') {
          console.log('TikTok Shop connection changed or first load, processing...');
          setLastTiktokConnectionData(ttIdentifier);

          if (tiktokConnection.id) {
            let isConnected = true;
            if (tiktokConnection.data && tiktokConnection.data.trim() !== '') {
              try {
                const parsed = JSON.parse(tiktokConnection.data);
                console.log('TikTok Shop parsed data:', parsed);
                if (parsed.isConnected === false || parsed.isConnected === 'false') {
                  isConnected = false;
                }
              } catch (e) {
                console.error('Error parsing TikTok Shop data:', e);
              }
            }
            console.log('TikTok Shop isConnected:', isConnected);
            setTiktokConnectionStatus(isConnected ? 'connected' : 'disconnected');
          } else {
            console.log('TikTok Shop entry found but no id — disconnected');
            setTiktokConnectionStatus('disconnected');
          }
        } else {
          console.log('TikTok Shop connection unchanged, skipping processing');
        }
      } else {
        console.log('No TikTok Shop connection in connections array — disconnected');
        setLastTiktokConnectionData(null);
        setTiktokConnectionStatus('disconnected');
      }
      console.log('=== END TIKTOK SHOP CONNECTION CHECK ===');

      // ── Handle eBay connection ──────────────────────────────────────────────
      const ebayConnection = companyInfo.connections.find((conn: any) =>
        conn.name === 'eBay' || conn.name === 'Ebay' || conn.name === 'ebay'
      );
      console.log('=== EBAY CONNECTION CHECK ===');
      console.log('eBay connection found?:', !!ebayConnection);

      if (ebayConnection) {
        const ebayIdentifier = `${ebayConnection.id || 'noid'}_${ebayConnection.data || 'nodata'}`;

        if (ebayIdentifier !== lastEbayConnectionData || ebayConnectionStatus === 'verifying') {
          console.log('eBay connection changed or first load, processing...');
          setLastEbayConnectionData(ebayIdentifier);

          if (ebayConnection.id) {
            let isConnected = true;
            if (ebayConnection.data && ebayConnection.data.trim() !== '') {
              try {
                const parsed = JSON.parse(ebayConnection.data);
                console.log('eBay parsed data:', parsed);
                if (parsed.isConnected === false || parsed.isConnected === 'false') {
                  isConnected = false;
                }
                if (parsed.order_sync !== undefined) {
                  setEbayOrderSync(parsed.order_sync === true || parsed.order_sync === 'true');
                }
              } catch (e) {
                console.error('Error parsing eBay data:', e);
              }
            }
            console.log('eBay isConnected:', isConnected);
            setEbayConnectionStatus(isConnected ? 'connected' : 'disconnected');
          } else {
            console.log('eBay entry found but no id — disconnected');
            setEbayConnectionStatus('disconnected');
          }
        } else {
          console.log('eBay connection unchanged, skipping processing');
        }
      } else {
        console.log('No eBay connection in connections array — disconnected');
        setLastEbayConnectionData(null);
        setEbayConnectionStatus('disconnected');
      }
      console.log('=== END EBAY CONNECTION CHECK ===');

      // ── Handle Big Cartel connection ────────────────────────────────────────
      const bigcartelConnection = companyInfo.connections.find((conn: any) =>
        conn.name === 'BigCartel' || conn.name === 'Big Cartel' || conn.name === 'bigcartel'
      );
      console.log('=== BIG CARTEL CONNECTION CHECK ===');
      console.log('Big Cartel connection found?:', !!bigcartelConnection);

      if (bigcartelConnection) {
        const bcIdentifier = `${bigcartelConnection.id || 'noid'}_${bigcartelConnection.data || 'nodata'}`;

        if (bcIdentifier !== lastBigcartelConnectionData || bigcartelConnectionStatus === 'verifying') {
          console.log('Big Cartel connection changed or first load, processing...');
          setLastBigcartelConnectionData(bcIdentifier);

          if (bigcartelConnection.id) {
            let isConnected = true;
            if (bigcartelConnection.data && bigcartelConnection.data.trim() !== '') {
              try {
                const parsed = JSON.parse(bigcartelConnection.data);
                console.log('Big Cartel parsed data:', parsed);
                if (parsed.isConnected === false || parsed.isConnected === 'false') {
                  isConnected = false;
                }
              } catch (e) {
                console.error('Error parsing Big Cartel data:', e);
              }
            }
            console.log('Big Cartel isConnected:', isConnected);
            setBigcartelConnectionStatus(isConnected ? 'connected' : 'disconnected');
          } else {
            console.log('Big Cartel entry found but no id — disconnected');
            setBigcartelConnectionStatus('disconnected');
          }
        } else {
          console.log('Big Cartel connection unchanged, skipping processing');
        }
      } else {
        console.log('No Big Cartel connection in connections array — disconnected');
        setLastBigcartelConnectionData(null);
        setBigcartelConnectionStatus('disconnected');
      }
      console.log('=== END BIG CARTEL CONNECTION CHECK ===');

    } else if (companyInfo !== null && companyInfo !== undefined) {
      // companyInfo has loaded but contains no connections — genuinely disconnected
      console.log("No connections available");
      dispatch(setConnectionVerificationStatus('disconnected'));
      setShopifyConnectionStatus('disconnected');
      setSquarespaceConnectionStatus('disconnected');
      setWixConnectionStatus('disconnected');
      setEtsyConnectionStatus('disconnected');
      setSquareConnectionStatus('disconnected');
      setBigcommerceConnectionStatus('disconnected');
      setTiktokConnectionStatus('disconnected');
      setEbayConnectionStatus('disconnected');
      setBigcartelConnectionStatus('disconnected');
    }
    // If companyInfo is null/undefined the fetch hasn't completed yet — keep 'verifying'
  }, [companyInfo, lastConnectionData, lastShopifyConnectionData, lastSquarespaceConnectionData, lastWixConnectionData, lastEtsyConnectionData, lastSquareConnectionData, lastBigcommerceConnectionData, lastTiktokConnectionData, lastEbayConnectionData, lastBigcartelConnectionData, dispatch]);

  // ── Per-platform connection status helpers ──────────────────────────────────
  const getStatus = (name: string) => {
    if (name === "WooCommerce") return connectionVerificationStatus;
    if (name === "Shopify") return shopifyConnectionStatus;
    if (name === "Squarespace") return squarespaceConnectionStatus;
    if (name === "Wix") return wixConnectionStatus;
    if (name === "Etsy") return etsyConnectionStatus;
    if (name === "Square") return squareConnectionStatus;
    if (name === "BigCommerce") return bigcommerceConnectionStatus;
    if (name === "TikTok Shop") return tiktokConnectionStatus;
    if (name === "eBay") return ebayConnectionStatus;
    if (name === "Big Cartel") return bigcartelConnectionStatus;
    return "idle";
  };

  const ENABLED = ["WooCommerce", "Excel", "Squarespace", "Wix", "Etsy", "Square", "Shopify", "BigCommerce", "TikTok Shop", "eBay", "Big Cartel"];

  // ── Order-sync toggle API call ───────────────────────────────────────────
  const ORDER_SYNC_PLATFORMS: Record<string, boolean> = {
    Wix: true,
    Squarespace: true,
    Shopify: true,
    eBay: true,
  };
  const platformToKey: Record<string, string> = {
    Wix: "wix",
    Squarespace: "squarespace",
    Shopify: "shopify",
    eBay: "ebay",
  };
  const orderSyncStateMap: Record<
    string,
    {
      value: boolean;
      loading: boolean;
      disconnecting: boolean;
      setValue: React.Dispatch<React.SetStateAction<boolean>>;
      setLoading: React.Dispatch<React.SetStateAction<boolean>>;
      setDisconnecting: React.Dispatch<React.SetStateAction<boolean>>;
    }
  > = {
    Wix: {
      value: wixOrderSync,
      loading: wixOrderSyncLoading,
      disconnecting: wixOrderSyncDisconnecting,
      setValue: setWixOrderSync,
      setLoading: setWixOrderSyncLoading,
      setDisconnecting: setWixOrderSyncDisconnecting,
    },
    Squarespace: {
      value: squarespaceOrderSync,
      loading: squarespaceOrderSyncLoading,
      disconnecting: squarespaceOrderSyncDisconnecting,
      setValue: setSquarespaceOrderSync,
      setLoading: setSquarespaceOrderSyncLoading,
      setDisconnecting: setSquarespaceOrderSyncDisconnecting,
    },
    Shopify: {
      value: shopifyOrderSync,
      loading: shopifyOrderSyncLoading,
      disconnecting: shopifyOrderSyncDisconnecting,
      setValue: setShopifyOrderSync,
      setLoading: setShopifyOrderSyncLoading,
      setDisconnecting: setShopifyOrderSyncDisconnecting,
    },
    eBay: {
      value: ebayOrderSync,
      loading: ebayOrderSyncLoading,
      disconnecting: ebayOrderSyncDisconnecting,
      setValue: setEbayOrderSync,
      setLoading: setEbayOrderSyncLoading,
      setDisconnecting: setEbayOrderSyncDisconnecting,
    },
  };

  const handleOrderSyncToggle = async (platform: string, newValue: boolean, e: React.MouseEvent) => {
    e.stopPropagation();
    const accountKey = customerInfo?.data?.account_key;
    if (!accountKey) return;

    const syncState = orderSyncStateMap[platform];
    if (!syncState) return;
    const { setLoading, setValue: setSync, setDisconnecting } = syncState;

    // When turning OFF, play the disconnect burst animation first
    if (!newValue) {
      setDisconnecting(true);
      await new Promise((r) => setTimeout(r, 560));
      setDisconnecting(false);
    }

    setLoading(true);
    try {
      // Build request body — Shopify needs storeName + access_token
      const body: Record<string, any> = {
        account_key: accountKey,
        platform: platformToKey[platform],
        order_sync: newValue,
      };

      if (platform === "Shopify") {
        // Read Shopify connection to get shop + access_token
        const shopifyConn = companyInfo?.connections?.find((c: any) => c.name === "Shopify");
        let storeName = "";
        let access_token = shopifyConn?.id || "";
        if (shopifyConn?.data) {
          try {
            const pd = JSON.parse(shopifyConn.data);
            storeName = pd.shop || pd.storeName || "";
            access_token = pd.access_token || shopifyConn.id || "";
          } catch (_) { }
        }
        body.storeName = storeName;
        body.access_token = access_token;
      }

      const res = await fetch(
        `${BASE_URL}stores/order-sync`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      );
      if (!res.ok) throw new Error("API error");
      setSync(newValue);
      notificationApi.success({
        message: `Auto-sync ${newValue ? "enabled" : "disabled"}`,
        description: `Automatic order sync for ${platform} has been ${newValue ? "turned on" : "turned off"}.`,
      });
    } catch {
      notificationApi.error({
        message: "Sync toggle failed",
        description: "Could not update the automatic order sync setting. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  // ── Per-platform disconnect handler (passed into PlatformSettingsModal) ──
  const handlePlatformDisconnected = (platformName: string) => {
    if (platformName === "Wix") setWixConnectionStatus("disconnected");
    if (platformName === "Squarespace") setSquarespaceConnectionStatus("disconnected");
    if (platformName === "Shopify") setShopifyConnectionStatus("disconnected");
    if (platformName === "WooCommerce") dispatch(setConnectionVerificationStatus("disconnected"));
    if (platformName === "Etsy") setEtsyConnectionStatus("disconnected");
    if (platformName === "Square") setSquareConnectionStatus("disconnected");
    if (platformName === "BigCommerce") setBigcommerceConnectionStatus("disconnected");
    if (platformName === "TikTok Shop") setTiktokConnectionStatus("disconnected");
    if (platformName === "eBay") setEbayConnectionStatus("disconnected");
    if (platformName === "Big Cartel") setBigcartelConnectionStatus("disconnected");
  };

  // ── TikTok Shop: disconnect API call ────────────────────────────────────────
  const handleTiktokDisconnect = async () => {
    const accountKey = customerInfo?.data?.account_key;
    if (!accountKey) return;
    setTiktokDisconnecting(true);
    try {
      const res = await fetch(`${TIKTOK_BASE_URL}tiktok/disconnect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account_key: accountKey }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setTiktokConnectionStatus('disconnected');
      setShowTiktokConnectModal(false);
      notificationApi.success({
        message: 'TikTok Shop Disconnected',
        description: 'Your TikTok Shop seller account has been disconnected.',
      });
    } catch (err) {
      notificationApi.error({
        message: 'Disconnect Failed',
        description: 'Could not disconnect TikTok Shop. Please try again.',
      });
    } finally {
      setTiktokDisconnecting(false);
    }
  };

  return (
    <div style={{ minHeight: "100%", background: isDark ? "#080c14" : "linear-gradient(135deg,#f0f4ff 0%,#fafbff 60%,#f4f8ff 100%)", padding: "40px 32px 60px" }}>

      <style>{`
        @keyframes lp-fade     { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:none} }
        @keyframes lp-pop      { 0%{transform:scale(.94)} 100%{transform:scale(1)} }
        @keyframes lp-badge    { from{opacity:0;transform:scale(.7)} to{opacity:1;transform:scale(1)} }
        @keyframes gear-float  { 0%,100%{transform:translateY(0px) rotate(0deg)} 50%{transform:translateY(-3px) rotate(8deg)} }
        @keyframes plug-glow   { 0%,100%{box-shadow:0 0 0 0 rgba(34,197,94,.45)} 50%{box-shadow:0 0 0 5px rgba(34,197,94,0)} }
        @keyframes plug-in     { 0%{opacity:0;transform:translateY(-4px) scale(.8)} 100%{opacity:1;transform:none scale(1)} }
        @keyframes plug-spin   { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }
        @keyframes unplug-pop  { 0%{opacity:0;transform:scale(.6)} 60%{transform:scale(1.15)} 100%{opacity:1;transform:scale(1)} }
        @keyframes soon-pulse  { 0%,100%{box-shadow:0 0 0 0 rgba(251,191,36,.35),0 2px 12px rgba(0,0,0,.06)} 50%{box-shadow:0 0 0 5px rgba(251,191,36,0),0 2px 12px rgba(0,0,0,.06)} }
        @keyframes soon-pulse-dark { 0%,100%{box-shadow:0 0 0 0 rgba(251,191,36,.28),0 2px 12px rgba(0,0,0,.06)} 50%{box-shadow:0 0 0 6px rgba(251,191,36,0),0 2px 12px rgba(0,0,0,.06)} }
        .lp-card {
          transition: box-shadow .22s ease, transform .22s ease, border-color .22s ease;
          animation: lp-fade .3s ease both;
          position: relative;
          z-index: 1;
          will-change: transform;
        }
        .lp-card:hover {
          box-shadow: 0 16px 48px rgba(0,0,0,.18) !important;
          transform: translateY(-5px) !important;
          z-index: 10;
        }
        .lp-card:hover .lp-logo { transform: scale(1.08); }
        .lp-logo { transition: transform .25s ease; }
        .lp-card:active { transform: translateY(-1px) scale(.98) !important; z-index: 10; }
        .lp-card-disabled-soon {
          pointer-events: none;
          cursor: default !important;
        }
        .lp-card-disabled-soon:hover {
          transform: translateY(-3px) !important;
          box-shadow: 0 10px 32px rgba(251,191,36,.18) !important;
        }
      `}</style>

      {/* ── Page header ── */}
      <div style={{ maxWidth: 900, margin: "0 auto 40px", textAlign: "center", animation: "lp-fade .35s ease both" }}>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800, color: isDark ? "#e8edf5" : "#0f1a2e", letterSpacing: -0.5 }}>
          Connect Your Store
        </h1>
        <p style={{ margin: "10px 0 0", fontSize: 15, color: isDark ? "#8892a4" : "#6b7280", maxWidth: 480, marginLeft: "auto", marginRight: "auto" }}>
          Select a platform below to import orders directly into FinerWorks for fulfillment.
        </p>
      </div>

      {/* ── Platform grid ── */}
      <div style={{
        maxWidth: 1000,
        margin: "0 auto",
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
        gap: 20,
        overflow: "visible",
        padding: "16px 16px 16px",
      }}>
        {images.map((image, i) => {
          const status = getStatus(image.name);
          const enabled = ENABLED.includes(image.name);
          // "Coming Soon" applies to Shopify and Square while their integrations are being finalized
          const isComingSoon = (image.name === "Square" && !SQUARE_ENABLED) || (image.name === "Shopify" && !SHOPIFY_ENABLED) || (image.name === "BigCommerce" && !BIGCOMMERCE_ENABLED) || (image.name === "TikTok Shop" && !TIKTOK_ENABLED) || (image.name === "eBay" && !EBAY_ENABLED) || (image.name === "Big Cartel" && !BIGCARTEL_ENABLED);
          const isConnected = status === "connected";
          const hasOrderSync = ORDER_SYNC_PLATFORMS[image.name] === true;
          const platformSync = orderSyncStateMap[image.name];
          const orderSyncOn = platformSync?.value ?? false;
          const orderSyncLoad = platformSync?.loading ?? false;
          const isVerifying = status === "verifying";
          const isDisconnected = status === "disconnected";

          return (
            <div
              key={image.name}
              className={`lp-card${isComingSoon ? " lp-card-disabled-soon" : ""}`}
              onClick={() => importData(image.name)}
              style={{
                background: isDark ? "#0f1724" : "#fff",
                borderRadius: 18,
                border: isComingSoon
                  ? (isDark ? "2px solid #1e2d42" : "2px solid #e8edf5")
                  : isConnected && enabled
                    ? "2px solid " + (isDark ? "#14b8a6" : "#52c41a")
                    : isDark ? "2px solid #1e2d42" : "2px solid #e8edf5",
                boxShadow: !isComingSoon && isConnected && enabled
                  ? "0 4px 20px rgba(82,196,26,.15)"
                  : "0 2px 12px rgba(0,0,0,.06)",
                animation: "lp-fade .3s ease both",
                padding: "28px 20px 22px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 12,
                cursor: isComingSoon ? "default" : "pointer",
                position: "relative",
                opacity: (isComingSoon || !enabled) ? 0.5 : 1,
                animationDelay: `${i * 0.04}s`,
                filter: isComingSoon ? "grayscale(0.8)" : "none",
              }}
            >
              {/* ── Status icon — top LEFT corner ── */}

              {/* Verifying: spinning ring — hidden for Coming Soon */}
              {isVerifying && enabled && !isComingSoon && (
                <span title="Verifying connection…" style={{
                  position: "absolute", top: 10, left: 10,
                  width: 26, height: 26, borderRadius: "50%",
                  border: "2.5px solid #3b82f6", borderTopColor: "transparent",
                  animation: "plug-spin .7s linear infinite",
                  display: "inline-block",
                }} />
              )}

              {/* Connected: glowing plug icon — hidden for Coming Soon */}
              {isConnected && enabled && !isComingSoon && (
                <span title="Connected" style={{
                  position: "absolute", top: 8, left: 8,
                  width: 28, height: 28, borderRadius: "50%",
                  background: isDark ? "rgba(34,197,94,.18)" : "rgba(34,197,94,.12)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  animation: "plug-glow 2s ease-in-out infinite, plug-in .3s ease both",
                }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2v4M8 6h8M7 10v4a5 5 0 0 0 10 0v-4M12 19v3" />
                    <line x1="9" y1="6" x2="9" y2="10" />
                    <line x1="15" y1="6" x2="15" y2="10" />
                  </svg>
                </span>
              )}

              {/* Disconnected: broken-link icon — hidden for Coming Soon */}
              {isDisconnected && enabled && image.name !== "Excel" && !isComingSoon && (
                <span title="Not connected — click to connect" style={{
                  position: "absolute", top: 8, left: 8,
                  width: 28, height: 28, borderRadius: "50%",
                  background: isDark ? "rgba(239,68,68,.14)" : "rgba(239,68,68,.08)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  animation: "unplug-pop .35s ease both",
                }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={isDark ? "#f87171" : "#dc2626"} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                    <line x1="2" y1="2" x2="22" y2="22" stroke={isDark ? "#f87171" : "#dc2626"} strokeWidth="2" />
                  </svg>
                </span>
              )}

              {/* Coming soon chip — neutral grey badge */}
              {(isComingSoon || !enabled) && (
                <span style={{
                  position: "absolute", top: 12, right: 12,
                  background: isDark ? "#1a2a40" : "#f3f4f6",
                  color: isDark ? "#3a5070" : "#9ca3af",
                  fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 999, letterSpacing: .3,
                }}>
                  SOON
                </span>
              )}

              {/* Beta chip — amber badge for platforms in beta */}
              {!isComingSoon && enabled && (image.name === "Wix" || image.name === "Square" || image.name === "TikTok Shop") && (
                <span title="This integration is currently in beta" style={{
                  position: "absolute", bottom: 10, right: 12,
                  background: isDark ? "rgba(245,158,11,.18)" : "rgba(245,158,11,.12)",
                  color: isDark ? "#fbbf24" : "#b45309",
                  fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 999, letterSpacing: .4,
                  border: `1px solid ${isDark ? "rgba(251,191,36,.25)" : "rgba(180,83,9,.2)"}`,
                  whiteSpace: "nowrap",
                }}>
                  BETA
                </span>
              )}

              {/* ── Gear settings modal — top RIGHT corner, only when connected ── */}
              {isConnected && enabled && image.name !== "Excel" && !isComingSoon && (
                <PlatformSettingsModal
                  platform={image.name}
                  hasOrderSync={hasOrderSync}
                  orderSyncOn={orderSyncOn}
                  orderSyncLoading={orderSyncLoad}
                  orderSyncDisconnecting={platformSync?.disconnecting ?? false}
                  onOrderSyncToggle={(val, e) => handleOrderSyncToggle(image.name, val, e)}
                  onDisconnected={() => handlePlatformDisconnected(image.name)}
                  isDark={isDark}
                />
              )}

              {/* Logo */}
              <div className="lp-logo" style={{
                width: 80, height: 80,
                borderRadius: 16,
                background: isDark ? (enabled ? "#1e2d44" : "#172034") : (enabled ? "#f8faff" : "#f3f4f6"),
                display: "flex", alignItems: "center", justifyContent: "center",
                padding: 12,
                border: isDark ? (enabled ? "1px solid #2d4260" : "1px solid #1d2e45") : "none",
                boxShadow: isDark ? (enabled ? "0 2px 8px rgba(0,0,0,.35)" : "none") : "inset 0 1px 3px rgba(0,0,0,.05)",
              }}>
                <img
                  src={image.img}
                  alt={image.name}
                  style={{ width: "100%", height: "100%", objectFit: "contain", filter: (enabled && !isComingSoon) ? "none" : "grayscale(1) opacity(.5)" }}
                />
              </div>

              {/* Name */}
              <p style={{ margin: 0, fontWeight: 700, fontSize: 14, color: isDark ? (enabled ? "#e8edf5" : "#4e5a6e") : (enabled ? "#1e2a3b" : "#9ca3af"), textAlign: "center" }}>
                {image.name}
              </p>

              {/* Action label */}
              <p style={{ margin: 0, fontSize: 11, color: isConnected ? (isDark ? "#14b8a6" : "#15803d") : enabled ? (isDark ? "#8892a4" : "#6b7280") : (isDark ? "#253347" : "#c4c9d4"), fontWeight: 500 }}>
                {(isComingSoon || !enabled)
                  ? "Coming soon"
                  : image.name === "Excel"
                    ? "Upload spreadsheet"
                    : isConnected
                      ? "Import orders →"
                      : "Click to connect"}
              </p>
            </div>
          );
        })}
      </div>

      {/* ── Modals ── */}
      {(openExcel || opensheet) && (
        <SpreadSheet isOpen={isOpen} onClose={onClose} />
      )}
      {/* TODO: Replace with dynamic shopify/auth backend endpoint when ready */}
      <Modal
        title="Connect to Shopify"
        open={showShopifyConnectModal}
        onCancel={() => setShowShopifyConnectModal(false)}
        footer={[
          <Button key="back" onClick={() => setShowShopifyConnectModal(false)}>
            Cancel
          </Button>,
          <Button
            key="submit"
            type="primary"
            onClick={() => {
              setShowShopifyConnectModal(false);
              window.location.href = "https://shpf.finerworks.com/auth?shop=finerworks-dev-3.myshopify.com"
                ;
            }}
          >
            Connect Store
          </Button>,
        ]}
      >
        <p>You need to link your Shopify store to FinerWorks to import orders.</p>
        <p>Click <strong>Connect Store</strong> to log in to your Shopify account and authorize access.</p>
      </Modal>
      {/* ── Wix install-first modal ── */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src={wix} alt="Wix" style={{ width: 28, height: 28, objectFit: 'contain' }} />
            <span style={{ fontWeight: 700, fontSize: 16 }}>Connect your Wix store</span>
          </div>
        }
        open={showWixInstallModal}
        onCancel={() => setShowWixInstallModal(false)}
        footer={null}
        width={480}
        centered
      >
        <div style={{ padding: '8px 0 4px' }}>
          <p style={{ fontSize: 13, color: isDark ? '#8892a4' : '#6b7280', marginBottom: 20, lineHeight: 1.6 }}>
            To import Wix orders, first install the <strong>FinerWorks</strong> app on your Wix site,
            then come back here to authorize the connection.
          </p>

          {[
            {
              n: 1,
              title: 'Install the FinerWorks app on Wix',
              desc: wixInstallClicked
                ? 'Install page opened in a new tab — click "Install" and pick your site.'
                : 'Opens the Wix install page in a new tab.',
              done: wixInstallClicked,
              active: !wixInstallClicked,
            },
            {
              n: 2,
              title: 'Authorize FinerWorks',
              desc: 'After installing, continue to link your Wix store to your FinerWorks account.',
              done: false,
              active: wixInstallClicked,
            },
          ].map((s) => (
            <div
              key={s.n}
              style={{
                display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 14px', marginBottom: 10,
                borderRadius: 10,
                border: `1px solid ${s.active ? '#00B5B5' : isDark ? '#1e3a5f' : '#e2e8f0'}`,
                background: s.active ? (isDark ? '#0b2a2e' : '#f0fafa') : (isDark ? '#0f1a2e' : '#f8fafc'),
                transition: 'all .2s',
              }}
            >
              <div style={{
                width: 28, height: 28, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13, fontWeight: 700,
                background: s.done ? '#dcfce7' : s.active ? '#00B5B5' : (isDark ? '#1e2a3f' : '#e2e8f0'),
                color: s.done ? '#16a34a' : s.active ? '#fff' : (isDark ? '#64748b' : '#64748b'),
              }}>
                {s.done ? '✓' : s.n}
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: isDark ? '#e2e8f0' : '#1e293b' }}>{s.title}</div>
                <div style={{ fontSize: 12, color: isDark ? '#8892a4' : '#64748b', marginTop: 2 }}>{s.desc}</div>
              </div>
            </div>
          ))}

          <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between', alignItems: 'center', marginTop: 18 }}>
            <Button type="link" style={{ padding: 0, fontSize: 12 }} onClick={() => { setShowWixInstallModal(false); startWixOAuth(); }}>
              Already installed? Skip
            </Button>
            <div style={{ display: 'flex', gap: 10 }}>
              <Button onClick={() => setShowWixInstallModal(false)}>Cancel</Button>
              {!wixInstallClicked ? (
                <Button
                  id="wix-install-app-btn"
                  type="primary"
                  style={{ background: '#00B5B5', borderColor: '#00B5B5' }}
                  onClick={() => {
                    window.open(WIX_APP_INSTALL_URL, '_blank', 'noopener,noreferrer');
                    setWixInstallClicked(true);
                  }}
                >
                  Install Wix App
                </Button>
              ) : (
                <Button
                  id="wix-continue-auth-btn"
                  type="primary"
                  onClick={() => { setShowWixInstallModal(false); startWixOAuth(); }}
                >
                  I've installed it — Continue
                </Button>
              )}
            </div>
          </div>
        </div>
      </Modal>
      {/* ── Shippo / Etsy connect modal ── */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src={etsy} alt="Etsy" style={{ width: 28, height: 28, objectFit: 'contain' }} />
            <span style={{ fontWeight: 700, fontSize: 16 }}>Connect Etsy via Shippo</span>
          </div>
        }
        open={showShippoConnectModal}
        onCancel={() => {
          if (!shippoConnecting) {
            setShowShippoConnectModal(false);
            setShippoConnectStep('idle');
            setShippoLiveKey('');
          }
        }}
        footer={null}
        width={480}
        centered
      >
        <div style={{ padding: '8px 0 4px' }}>
          <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 20, lineHeight: 1.6 }}>
            Enter your <strong>Shippo Live API key</strong> to enable Etsy order import.
            You can find this in your{' '}
            <a href="https://support.finerworks.com/how-to-use-the-order-fulfillment-app/etsy-documentation/" target="_blank" rel="noopener noreferrer" style={{ color: '#2563eb' }}>GoShippo documentation</a>.
          </p>

          {/* Live key input */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: isDark ? '#8892a4' : '#374151', marginBottom: 6, textTransform: 'uppercase', letterSpacing: .4 }}>
              Live Key
            </label>
            <input
              id="shippo-live-key"
              type="text"
              placeholder="shippo_live_…"
              value={shippoLiveKey}
              onChange={e => { setShippoLiveKey(e.target.value); setShippoConnectStep('idle'); }}
              disabled={shippoConnecting}
              style={{
                width: '100%', padding: '10px 12px', borderRadius: 8,
                border: `1.5px solid ${shippoConnectStep === 'invalid' || shippoConnectStep === 'error' ? '#ef4444' : shippoConnectStep === 'valid' ? '#22c55e' : '#d1d5db'}`,
                fontSize: 13, fontFamily: 'monospace', outline: 'none', boxSizing: 'border-box',
                background: isDark ? '#0f1724' : '#fff', color: isDark ? '#e8edf5' : '#111827',
                transition: 'border-color 0.2s',
              }}
            />
          </div>

          {/* ── Progress steps — shown once connecting starts ── */}
          {shippoConnectStep !== 'idle' && (
            <div style={{
              background: isDark ? '#0f1a2e' : '#f8fafc',
              border: `1px solid ${isDark ? '#1e3a5f' : '#e2e8f0'}`,
              borderRadius: 10, padding: '14px 16px', marginBottom: 20,
            }}>
              {/* Step 1 — Validate key */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                {/* Icon */}
                <div style={{
                  width: 28, height: 28, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: shippoConnectStep === 'validating' ? '#eff6ff'
                    : shippoConnectStep === 'valid' || shippoConnectStep === 'connecting' ? '#dcfce7'
                      : '#fee2e2',
                }}>
                  {shippoConnectStep === 'validating' ? (
                    <svg style={{ width: 16, height: 16, animation: 'spin 1s linear infinite', color: '#3b82f6' }} viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="50 80" strokeLinecap="round" />
                    </svg>
                  ) : shippoConnectStep === 'valid' || shippoConnectStep === 'connecting' ? (
                    <svg style={{ width: 14, height: 14, color: '#16a34a' }} viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    <svg style={{ width: 14, height: 14, color: '#dc2626' }} viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: isDark ? '#e2e8f0' : '#1e293b' }}>
                    Step 1 — Validating API Key
                  </div>
                  <div style={{
                    fontSize: 12, color:
                      shippoConnectStep === 'validating' ? '#3b82f6'
                        : shippoConnectStep === 'valid' || shippoConnectStep === 'connecting' ? '#16a34a'
                          : '#dc2626',
                    marginTop: 2,
                  }}>
                    {shippoConnectStep === 'validating' && 'Checking your key with Shippo…'}
                    {(shippoConnectStep === 'valid' || shippoConnectStep === 'connecting') && 'Shippo live key is valid ✓'}
                    {shippoConnectStep === 'invalid' && 'Invalid key — please double-check and try again'}
                    {shippoConnectStep === 'error' && 'Could not reach Shippo — check your connection'}
                  </div>
                </div>
              </div>

              {/* Connector line */}
              <div style={{ width: 2, height: 10, background: isDark ? '#1e3a5f' : '#e2e8f0', marginLeft: 13, marginBottom: 10 }} />

              {/* Step 2 — Save connection */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: shippoConnectStep === 'connecting' ? '#eff6ff'
                    : isDark ? '#1e2a3f' : '#f1f5f9',
                  opacity: shippoConnectStep === 'validating' || shippoConnectStep === 'invalid' || shippoConnectStep === 'error' ? 0.4 : 1,
                }}>
                  {shippoConnectStep === 'connecting' ? (
                    <svg style={{ width: 16, height: 16, animation: 'spin 1s linear infinite', color: '#3b82f6' }} viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="50 80" strokeLinecap="round" />
                    </svg>
                  ) : (
                    <svg style={{ width: 14, height: 14, color: isDark ? '#64748b' : '#94a3b8' }} viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z" clipRule="evenodd" />
                    </svg>
                  )}
                </div>
                <div style={{ opacity: shippoConnectStep === 'validating' || shippoConnectStep === 'invalid' || shippoConnectStep === 'error' ? 0.4 : 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: isDark ? '#e2e8f0' : '#1e293b' }}>
                    Step 2 — Saving Connection
                  </div>
                  <div style={{ fontSize: 12, color: shippoConnectStep === 'connecting' ? '#3b82f6' : isDark ? '#64748b' : '#94a3b8', marginTop: 2 }}>
                    {shippoConnectStep === 'connecting' ? 'Saving your key to FinerWorks…' : 'Waiting for key validation…'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CSS keyframe for spinner */}
          <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <Button
              onClick={() => { setShowShippoConnectModal(false); setShippoConnectStep('idle'); setShippoLiveKey(''); }}
              disabled={shippoConnecting}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              loading={shippoConnecting}
              disabled={!shippoLiveKey.trim() || shippoConnecting}
              onClick={async () => {
                const accountKey = customerInfo?.data?.account_key;
                if (!accountKey) return;

                setShippoConnecting(true);
                setShippoConnectStep('validating');

                try {
                  // ── Phase 1: Validate the live key ─────────────────────────
                  const validateRes = await fetch(`${BASE_URL}shippo/validate-key`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ live_key: shippoLiveKey.trim() }),
                  });

                  const validateData = await validateRes.json().catch(() => ({}));

                  if (!validateData?.valid || validateData?.status === false) {
                    // Key is invalid
                    setShippoConnectStep('invalid');
                    notificationApi.error({
                      message: 'Invalid API Key',
                      description: validateData?.message || 'The Shippo live key you entered is not valid. Please check and try again.',
                    });
                    return; // stop — don't proceed to save
                  }

                  // ── Phase 2: Save the connection ────────────────────────────
                  setShippoConnectStep('connecting');

                  const connectRes = await fetch(`${BASE_URL}shippo/connect`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ account_key: accountKey, live_key: shippoLiveKey.trim() }),
                  });

                  if (!connectRes.ok) throw new Error(`HTTP ${connectRes.status}`);

                  setEtsyConnectionStatus('connected');
                  setShowShippoConnectModal(false);
                  setShippoConnectStep('idle');
                  setShippoLiveKey('');
                  notificationApi.success({
                    message: 'Etsy Connected',
                    description: 'Your Shippo key has been validated and saved. You can now import Etsy orders.',
                  });
                } catch (err: any) {
                  setShippoConnectStep('error');
                  notificationApi.error({
                    message: 'Connection Failed',
                    description: 'Could not complete the connection. Please check your key and try again.',
                  });
                } finally {
                  setShippoConnecting(false);
                }
              }}
            >
              {shippoConnectStep === 'invalid' || shippoConnectStep === 'error' ? 'Retry' : 'Connect'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* ── TikTok Shop connect modal ── */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src={tiktok} alt="TikTok Shop" style={{ width: 28, height: 28, objectFit: 'contain', borderRadius: 6 }} />
            <span style={{ fontWeight: 700, fontSize: 16 }}>Connect TikTok Shop</span>
          </div>
        }
        open={showTiktokConnectModal}
        onCancel={() => !tiktokDisconnecting && setShowTiktokConnectModal(false)}
        footer={null}
        width={500}
        centered
      >
        <div style={{ padding: '8px 0 4px' }}>
          {tiktokConnectionStatus !== 'connected' ? (
            <>
              <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 16, lineHeight: 1.7 }}>
                Connect your <strong>TikTok Shop</strong> seller account to FinerWorks to automatically import and fulfill orders.
              </p>

              {/* OAuth flow diagram */}
              <div style={{
                background: isDark ? '#0f1a2e' : '#f8fafc',
                border: `1px solid ${isDark ? '#1e3a5f' : '#e2e8f0'}`,
                borderRadius: 10, padding: '14px 16px', marginBottom: 20,
              }}>
                {[
                  { n: 1, title: 'Authorize on TikTok', desc: "You'll be redirected to TikTok to grant order access." },
                  { n: 2, title: 'Return to FinerWorks', desc: 'After authorizing, you\'ll be redirected back automatically.' },
                  { n: 3, title: 'Start importing orders', desc: 'Your TikTok Shop orders will be ready to import.' },
                ].map((s, idx) => (
                  <div key={s.n}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                      <div style={{
                        width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 13, fontWeight: 700,
                        background: isDark ? '#0b2a2e' : '#e0f2fe',
                        color: isDark ? '#67e8f9' : '#0369a1',
                      }}>
                        {s.n}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: isDark ? '#e2e8f0' : '#1e293b' }}>{s.title}</div>
                        <div style={{ fontSize: 12, color: isDark ? '#8892a4' : '#64748b', marginTop: 2 }}>{s.desc}</div>
                      </div>
                    </div>
                    {idx < 2 && <div style={{ width: 2, height: 10, background: isDark ? '#1e3a5f' : '#e2e8f0', marginLeft: 13, marginTop: 4, marginBottom: 4 }} />}
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <Button onClick={() => setShowTiktokConnectModal(false)}>Cancel</Button>
                <Button
                  id="tiktok-connect-btn"
                  type="primary"
                  style={{ background: '#010101', borderColor: '#010101' }}
                  onClick={() => {
                    const accountKey = customerInfo?.data?.account_key;
                    if (!accountKey) return;
                    const returnUrl = `${window.location.origin}/`;
                    window.location.href = `${TIKTOK_BASE_URL}tiktok/auth?account_key=${accountKey}&return_url=${encodeURIComponent(returnUrl)}`;
                  }}
                >
                  Authorize with TikTok
                </Button>
              </div>
            </>
          ) : (
            <>
              <p style={{ fontSize: 13, color: isDark ? '#8892a4' : '#6b7280', marginBottom: 20, lineHeight: 1.6 }}>
                Your TikTok Shop seller account is currently <strong style={{ color: '#22c55e' }}>connected</strong>.
                You can disconnect it below if you'd like to unlink your store.
              </p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <Button onClick={() => setShowTiktokConnectModal(false)}>Close</Button>
                <Button
                  id="tiktok-disconnect-btn"
                  danger
                  loading={tiktokDisconnecting}
                  onClick={handleTiktokDisconnect}
                >
                  Disconnect TikTok Shop
                </Button>
              </div>
            </>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default Landing;

