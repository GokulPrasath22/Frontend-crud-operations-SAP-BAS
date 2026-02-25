sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/core/Fragment",
    "sap/m/ColumnListItem"
], function (Controller, JSONModel, MessageToast, MessageBox, Fragment, ColumnListItem) {
    "use strict";

    return Controller.extend("project1.controller.View1", {

        onInit: function () {
            // Initialize local model for Dialog inputs
            var oLocalData = {
                subject: "",
                recipient: "",
                body: ""
            };
            var oLocalModel = new JSONModel(oLocalData);
            this.getView().setModel(oLocalModel, "localModel");

           
            var oMailModel = new JSONModel([]); 
           this.getView().setModel(oMailModel, "MailModel");

            var oMailModel1 = new JSONModel([]); 
            this.getView().setModel(oMailModel1, "MailModel1"); //Duplicate JSONModel

    // 2. Get the OData Model
    var oModel = this.getOwnerComponent().getModel();
    if (oModel) {
        oModel.metadataLoaded().then(function() {
            oModel.read("/Mails", {
                success: function(oData) {
                    this.getView().getModel("MailModel").setData({
                     items: oData.results });
                    this.getView().getModel("MailModel1").setData({   //Duplicate JSONModel
                     items: oData.results });
                        // console.log("Data loaded:", oData.results);
                        }.bind(this),
                error: function(oError) {
                    console.error(oError);
                }
            });
        }.bind(this));
    }



    // // 2. Get the OData Model
    // var oModel = this.getOwnerComponent().getModel();
    // if (oModel) {
    //     oModel.metadataLoaded().then(function() {
    //         oModel.read("/Mails", {
    //             success: function(oData) {
    //                 this.getView().getModel("MailModel1").setData({
    //                  items: oData.results });
    //                     // console.log("Data loaded:", oData.results);
    //                     }.bind(this),
    //             error: function(oError) {
    //                 console.error(oError);
    //             }
    //         });
    //     }.bind(this));
    // }

    	
    this.oTable = this.byId("table");
    var oBindingInfo = this.oTable.getBindingInfo("items");
    this.oReadOnlyTemplate = oBindingInfo.template; 

    // 2. Define the Editable Template (Match your backend lowercase names!)
    this.oEditableTemplate = new sap.m.ColumnListItem({
        cells: [
            new sap.m.Input({ value: "{MailModel>subject}" }),
            new sap.m.Input({ value: "{MailModel>recipient}" }),
            new sap.m.Input({ value: "{MailModel>isStarred}" }) // Use status or isStarred
        ]
    });

    },
    

    _refreshData: function () {
            var oModel = this.getOwnerComponent().getModel();
            oModel.read("/Mails", {
                success: function (oData) {
                    this.getView().getModel("MailModel").setData({ items: oData.results });
                }.bind(this)
            });
        },

        /**
         * Opens Dialog for Creating a new record
         */
        onCreate: function () {
            this._sUpdateId = null; // Clear ID so we know it's a new record
            this.getView().getModel("localModel").setData({ subject: "", recipient: "", body: "" });
            this._openDialog("Create New Mail");
        },
        /**
         * Internal helper to load and open the fragment
         */
        _openDialog: function (sTitle) {
            var oView = this.getView();
            if (!this._pDialog) {
                this._pDialog = Fragment.load({
                    id: oView.getId(),
                    name: "project1.view.fragment.CreateDialog",
                    controller: this
                }).then(function (oDialog) {
                    oView.addDependent(oDialog);
                    return oDialog;
                });
            }
            this._pDialog.then(function (oDialog) {
                oDialog.setTitle(sTitle);
                oDialog.open();
            });
        },      
       onSaveMail: function () {
            var oODataModel = this.getOwnerComponent().getModel();
            var oLocalData = this.getView().getModel("localModel").getProperty("/items");

            this.getView().setBusy(true);

            if (this._sUpdateId) {
                // UPDATE: Construct path using stored ID
                var sPath = "/Mails('" + this._sUpdateId + "')"; 
                oODataModel.update(sPath, oLocalData, { 
                    success: function () { this._finishSave("Updated!"); }.bind(this),
                    error: function () { this.getView().setBusy(false); }
                });
            } else {
                // CREATE
                oODataModel.create("/Mails", oLocalData, {
                    success: function () { this._finishSave("Created!"); }.bind(this),
                    error: function () { this.getView().setBusy(false); }
                });
            }
        },

        /**
         * Opens Dialog for Editing an existing record
         */
        onEdit: function (oEvent) {
            // Get data from the JSON Model context
            var oContext = oEvent.getSource().getBindingContext("MailModel");
            var oData = oContext.getObject();

            this._sUpdateId = oData.ID; // Store the ID for the update call

            this.getView().getModel("localModel").setData({
                subject: oData.subject,
                recipient: oData.recipient,
                body: oData.body
            });

            this._openDialog("Edit Mail");
        },


        /**
         * Delete function for MultiSelect table
         */
        onDelete: function () {
            var oTable = this.byId("table");
            var aSelectedItems = oTable.getSelectedItems();
            var oODataModel = this.getOwnerComponent().getModel();

            if (aSelectedItems.length === 0) {
                MessageToast.show("Select an item first!");
                return;
            }
            MessageBox.confirm("Delete selected items?", {
                onClose: function (sAction) {
                    if (sAction === "OK") {
                        this.getView().setBusy(true);
                        var iDone = 0;-                       
                        aSelectedItems.forEach(function (oItem) {
                            var oData = oItem.getBindingContext("MailModel").getObject();
                            var sPath = "/Mails('" + oData.ID + "')";
                            
                            oODataModel.remove(sPath, {
                                success: function () {
                                    iDone++;
                                    if (iDone === aSelectedItems.length) {
                                        this._finishSave("Deleted!");
                                        oTable.removeSelections();
                                    }
                                }.bind(this)
                            });
                        }.bind(this));
                    }
                }.bind(this)
            });
        },

/**
 * Internal helper to clean up after multiple deletes
 */
        _finishSave: function (sMsg) {
            this.getView().setBusy(false);
            MessageToast.show(sMsg);
            this.onCloseDialog();
            this._refreshData(); // Manually reload JSON model from OData
        },

        onCloseDialog: function () {
            this.byId("_IDGenDialog").close();
        },



onEdits: function() {
    this.byId("editButton").setVisible(false);
    this.byId("saveButton").setVisible(true);
    this.byId("cancelButton").setVisible(true);
    
    this.rebindTable(this.oEditableTemplate, "Edit");
        },

onSave: function() {
    var oODataModel = this.getOwnerComponent().getModel();
    var aWorkingData = this.getView().getModel("MailModel").getProperty("/items");
    var aOriginalData = this.getView().getModel("MailModel1").getProperty("/items");

    var sUuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    this.getView().setBusy(true);

    aWorkingData.forEach(function (oWorkingItem, iIndex) {
        var oOriginalItem = aOriginalData[iIndex];

        // 1. Check if changed
        if (oWorkingItem.subject !== oOriginalItem.subject || 
            oWorkingItem.recipient !== oOriginalItem.recipient) {
            
            // 2. ONLY proceed if the ID is a valid UUID
            if (sUuidRegex.test(oWorkingItem.ID)) {
                var sPath = "/Mails('" + oWorkingItem.ID + "')";
                oODataModel.update(sPath, {
                    subject: oWorkingItem.subject,
                    recipient: oWorkingItem.recipient,
                    isStarred: oWorkingItem.isStarred
                });
            } else {
                console.warn("Skipping update for invalid ID: " + oWorkingItem.ID);
            }
        }
    });
    oODataModel.submitChanges({
        success: function (oData) {
            this.getView().setBusy(false);
            // ... same success logic as before ...
        }.bind(this),
        error: function (oError) {
            this.getView().setBusy(false);
            sap.m.MessageBox.error("Update failed. Check console for ID errors.");
        }.bind(this)
    });
},

onCancel: function() {
    var oModel = this.getOwnerComponent().getModel();
    
    // 1. REVERT the data back to original state
    oModel.resetChanges();
    
    // 2. Go back to read-only mode
    this._finishEditProcess();
    sap.m.MessageToast.show("Changes cancelled");
},

// Helper function to handle the UI toggle logic
_finishEditProcess: function() {
    this.byId("saveButton").setVisible(false);
    this.byId("cancelButton").setVisible(false);
    this.byId("editButton").setVisible(true);
    
    // Switch the table back to the Read-Only Template
    this.rebindTable(this.oReadOnlyTemplate, "Navigation");
},
_switchToReadMode: function() {
    this.byId("saveButton").setVisible(false);
    this.byId("cancelButton").setVisible(false);
    this.byId("editButton").setVisible(true);
    this.rebindTable(this.oReadOnlyTemplate, "Navigation");
},

rebindTable: function(oTemplate, sKeyboardMode) {
    this.oTable.bindItems({
        path: "MailModel>/items",
        template: oTemplate,
        templateShareable: true,
    });
}

    });
});