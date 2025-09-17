const paypal = require("paypal-rest-sdk");

paypal.configure({
  mode: "sandbox",
  client_id: "AUMazc_0BiVYyPnkiQjN5vOD2GmgjK_vZLN5ExBulenH9_ofhR32e4Er9iD69HV3xDyNWErhY_b4DsKU",
  client_secret: "EMwc29R6VbilG_c1Vxi0FiW05bYASe0VO54j8RnYzd_0mxQOh2Xn_l80uiYHSLCDk9bLkqxKA9sTnz36",});

module.exports = paypal;
