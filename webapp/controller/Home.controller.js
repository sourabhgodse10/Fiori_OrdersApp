sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/BindingMode",
    "sap/ui/core/Fragment",
    "sap/ui/model/Sorter"
], (Controller, JSONModel, BindingMode, Fragment, Sorter) => {
    "use strict";

    return Controller.extend("ordersapp.controller.Home", {
        onInit() {
            var Odata = {
                "title": "My Orders",
            };
            var OModel = new JSONModel(Odata);
            OModel.setDefaultBindingMode(BindingMode.OneWay);
            this.getView().setModel(OModel, "Odata");
        },
        
        onSearch(oEvent) {
            var ofilter=[];
            var sQuery=oEvent.getParameter("query");

            if(sQuery){
                var oFilter = new sap.ui.model.Filter("CustomerID",sap.ui.model.FilterOperator.Contains,sQuery);
                ofilter.push(oFilter);
            }
            var oTable=this.byId("idordersTable");
            var oBinding=oTable.getBinding("items");
            oBinding.filter(ofilter);

        },
        onfilter() {
            alert("Filter button clicked!");
        },
        onsort(){
            var oView = this.getView();

            if (!this._oSortDialog) {
                Fragment.load({
                    id: oView.getId(),
                    name: "ordersapp.Fragment.SortDialog",
                    controller: this
                }).then(function(oDialog){
                    this._oSortDialog = oDialog;
                    oView.addDependent(oDialog);
                    oDialog.open();
                }.bind(this)).catch(function(oError){
                    console.error("Failed to load Sort dialog:", oError);
                });
            } else {
                this._oSortDialog.open();
            }
        },

        onsortDialogConfirm(oEvent){
            var oSortItem = oEvent.getParameter("sortItem");
            var sColumnpath = "ShipCity";
            var bDescending = oEvent.getParameter("sortDescending");
            var oSorter = [];

            if(oSortItem){
                sColumnpath = oSortItem.getKey();
            }
            oSorter.push(new Sorter(sColumnpath, bDescending));
            var oTable = this.byId("idordersTable");
            var oBinding = oTable.getBinding("items");
            oBinding.sort(oSorter);
            },

        onOrderPress(oEvent) {
            var oItem = oEvent.getSource();
            var oContext = oItem.getBindingContext();
            var sOrderId = oContext.getProperty("OrderID");
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("RouteOrderDetail", { orderId: sOrderId });
        }
    });
});