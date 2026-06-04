sap.ui.define([
    "sap/ui/core/mvc/Controller"
], (Controller) => {
    "use strict";

    return Controller.extend("ordersapp.controller.OrderDetail", {
        onInit() {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("RouteOrderDetail").attachPatternMatched(this._onOrderMatched, this);
        },

        _onOrderMatched(oEvent) {
            var sOrderId = oEvent.getParameter("arguments").orderId;
            var sPath = "/Orders(" + sOrderId + ")";
            this.getView().bindElement({
                path: sPath,
                parameters: {
                    expand: "Order_Details"
                }
            });
        },

        onNavBack() {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("RouteHome");
        }
    });
});
