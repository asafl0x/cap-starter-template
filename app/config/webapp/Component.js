sap.ui.define(["sap/ui/core/UIComponent", "sap/ui/model/json/JSONModel"], function (UIComponent, JSONModel) {
  "use strict";
  return UIComponent.extend("spendlens.config.Component", {
    metadata: { manifest: "json" },
    init: function () {
      UIComponent.prototype.init.apply(this, arguments);
      // UI state model
      this.setModel(new JSONModel({
        destinationName: "S4D",
        directUrl:       "",
        odataPath:       "/sap/opu/odata4/sap/api_purchaseorder_2/srvd_a2x/sap/purchaseorder/0001",
        authMode:        "basic",
        serviceUsername: "",
        servicePassword: "",
        testStatus:      "untested",  // 'untested'|'testing'|'ok'|'error'
        testMessage:     "",
        testDuration:    0,
        systemInfo:      "",
        isSaving:        false,
        isTesting:       false,
        lastSaved:       null
      }), "ui");
      this.getRouter().initialize();
    }
  });
});
