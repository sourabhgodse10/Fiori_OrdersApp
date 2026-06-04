sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/BindingMode",
    "sap/ui/core/Fragment",
    "sap/ui/model/Sorter",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], (Controller, JSONModel, BindingMode, Fragment, Sorter, Filter, FilterOperator) => {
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
            var oView = this.getView();

            // Read every currently loaded row from the table binding
            var aContexts = this.byId("idordersTable").getBinding("items").getCurrentContexts();
            // Walk the contexts, collect unique ShipCountry values
            var oSeen = {};
            var aCountries = [];
            aContexts.forEach(function (oCtx) {
                var sCountry = oCtx.getProperty("ShipCountry");
                if (sCountry && !oSeen[sCountry]) {
                    oSeen[sCountry] = true;
                    aCountries.push({ country: sCountry });
                }
            });
            aCountries.sort(function (a, b) { return a.country.localeCompare(b.country); });

            // Store the unique countries in a named model so the fragment can bind to them
            oView.setModel(new JSONModel({ countries: aCountries }), "filterModel");

            // Load the fragment once, then reuse it on subsequent clicks
            if (!this._oFilterDialog) {
                Fragment.load({
                    id: oView.getId(),
                    name: "ordersapp.Fragment.FilterDialog",
                    controller: this
                }).then(function (oDialog) {
                    this._oFilterDialog = oDialog;
                    oView.addDependent(oDialog);   // ties dialog lifecycle to the view
                    oDialog.open();
                }.bind(this)).catch(function (oError) {
                    console.error("Failed to load Filter dialog:", oError);
                });
            } else {
                this._oFilterDialog.open();
            }
        },

        onFilterDialogConfirm(oEvent) {
            var aSelectedItems = oEvent.getParameter("filterItems");
            var aFilters = [];

            // Each selected item carries the chosen value; its parent carries the field key
            aSelectedItems.forEach(function (oItem) {
                var sField = oItem.getParent().getKey();   // e.g. "ShipCountry"
                var sValue = oItem.getKey();               // e.g. "Germany"
                aFilters.push(new Filter(sField, FilterOperator.EQ, sValue));
            });

            // Combine multiple selections with OR so "Germany OR France" works
            var oCombined = aFilters.length > 1
                ? new Filter({ filters: aFilters, and: false })
                : aFilters[0] || null;

            var oBinding = this.byId("idordersTable").getBinding("items");
            oBinding.filter(oCombined ? [oCombined] : []);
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