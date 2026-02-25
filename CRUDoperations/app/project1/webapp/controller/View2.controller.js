sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/core/Fragment"
], function (Controller, JSONModel, MessageToast, MessageBox, Fragment) {
    "use strict";

    return Controller.extend("project1.controller.View2", {

        onInit: function () {
            this.oTable = this.byId("table");

            // 1. Define Templates for Switching Modes
            // Read-Only Template (matches your XML structure)
            this.oReadOnlyTemplate = new sap.m.ColumnListItem({
                cells: [
                    new sap.m.ObjectIdentifier({ title: "{localModel>subject}", text: "{localModel>body}" }),
                    new sap.m.Text({ text: "{localModel>recipient}" }),
                    new sap.m.ObjectStatus({
                        text: "{= ${localModel>isStarred} ? 'Starred' : 'Normal' }",
                        state: "{= ${localModel>isStarred} ? 'Warning' : 'None' }",
                        icon: "{= ${localModel>isStarred} ? 'sap-icon://favorite' : 'sap-icon://unfavorite' }"
                    })
                ]
            });

            // Editable Template (Inputs for the bulk edit mode)
            this.oEditableTemplate = new sap.m.ColumnListItem({
                cells: [
                    new sap.m.Input({ value: "{localModel>subject}" }),
                    new sap.m.Input({ value: "{localModel>recipient}" }),
                    new sap.m.CheckBox({ selected: "{localModel>isStarred}" })
                ]
            });

            // 2. Setup Models
            var oLocalModel = new JSONModel({ MyMailData: [] });
            var oBackupModel = new JSONModel({ MyMailData: [] });
            this.getView().setModel(oLocalModel, "localModel");
            this.getView().setModel(oBackupModel, "localModelBackup");

            this.readMailsFromBackend();
        },

        readMailsFromBackend: function () {
            var oModel = this.getOwnerComponent().getModel();
            var oLocalModel = this.getView().getModel("localModel");
            var oBackupModel = this.getView().getModel("localModelBackup");
            var oListBinding = oModel.bindList("/Mails");

            this.getView().setBusy(true);

            oListBinding.requestContexts(0, 100).then(function (aContexts) {
                var aItems = aContexts.map(oCtx => oCtx.getObject());
                oLocalModel.setProperty("/MyMailData", aItems);
                // Create backup for cancellation
                oBackupModel.setProperty("/MyMailData", JSON.parse(JSON.stringify(aItems)));  //Duplicate JSONModel
                this.getView().setBusy(false);
            }.bind(this)).catch(function (oError) {
                this.getView().setBusy(false);
                MessageToast.show("Error reading backend data.");
            }.bind(this));
        },

        // --- Create Logic ---
        onCreate: function () {
            var oView = this.getView();
            oView.getModel("localModel").setProperty("/newMail", {
                recipient: "", subject: "", body: "", isStarred: false
            });

            if (!this._pDialog) {
                this._pDialog = Fragment.load({
                    id: oView.getId(),
                    name: "project1.view.fragment.CreateMail",
                    controller: this
                }).then(function (oDialog) {
                    oView.addDependent(oDialog);
                    return oDialog;
                });
            }
            this._pDialog.then(oDialog => oDialog.open());
        },

        onSaveCreate: function () {
            var oModel = this.getOwnerComponent().getModel();
            var oNewMailData = this.getView().getModel("localModel").getProperty("/newMail");
            var oListBinding = oModel.bindList("/Mails");

            this.byId("createMailDialog").setBusy(true);
            var oContext = oListBinding.create(oNewMailData);

            .created().then(function () {
                this.byId("createMailDialog").setBusy(false);
                MessageToast.show("Mail Sent!");
                this.onCloseDialog();
                this.readMaioContextlsFromBackend();
            }.bind(this)).catch(function () {
                this.byId("createMailDialog").setBusy(false);
                MessageToast.show("Error creating mail.");
            }.bind(this));
        },

        onCloseDialog: function () {
            this.byId("createMailDialog").close();
        },

        // --- Delete Logic ---
        onDelete: function () {
            var aSelectedItems = this.oTable.getSelectedItems();
            if (aSelectedItems.length === 0) {
                MessageToast.show("Please select at least one item.");
                return;
            }

            MessageBox.confirm("Delete " + aSelectedItems.length + " item(s)?", {
                onClose: function (sAction) {
                    if (sAction === MessageBox.Action.OK) {
                        this._executeDelete(aSelectedItems);
                    }
                }.bind(this)
            });
        },

        _executeDelete: function (aSelectedItems) {
            var oModel = this.getOwnerComponent().getModel();
            var oLocalModel = this.getView().getModel("localModel");
            var aCurrentData = oLocalModel.getProperty("/MyMailData");
            var aPromises = [];
            var aDeletedIds = [];

            this.getView().setBusy(true);

            aSelectedItems.forEach(function (oItem) {
                var oObj = oItem.getBindingContext("localModel").getObject();
                var oCtxV4 = oModel.bindContext("/Mails(" + oObj.ID + ")").getBoundContext();
                aPromises.push(oCtxV4.delete().then(() => aDeletedIds.push(oObj.ID)));
            });

            Promise.all(aPromises).then(function () {
                var aNewData = aCurrentData.filter(item => !aDeletedIds.includes(item.ID));
                oLocalModel.setProperty("/MyMailData", aNewData);
                this.getView().setBusy(false);
                this.oTable.removeSelections();
                MessageToast.show("Deleted successfully.");
            }.bind(this));
        },

        // --- Bulk Edit / Save / Cancel Logic ---
        rebindTable: function (oTemplate) {
            this.oTable.bindItems({
                path: "localModel>/MyMailData",
                template: oTemplate,
                templateShareable: true
            });
        },

        onEdits: function () {
            this.byId("editButton").setVisible(false);
            this.byId("saveButton").setVisible(true);
            this.byId("cancelButton").setVisible(true);
            this.rebindTable(this.oEditableTemplate);
        },

        onSave: function () {
            var oModel = this.getOwnerComponent().getModel();
            var aWorkingData = this.getView().getModel("localModel").getProperty("/MyMailData");
            var aOriginalData = this.getView().getModel("localModelBackup").getProperty("/MyMailData");

            this.getView().setBusy(true);
            var bChanged = false;

            aWorkingData.forEach(function (oItem, i) {
                var oOld = aOriginalData[i];
                if (oItem.subject !== oOld.subject || oItem.recipient !== oOld.recipient || oItem.isStarred !== oOld.isStarred) {
                    bChanged = true;
                    var oCtx = oModel.bindContext("/Mails(" + oItem.ID + ")").getBoundContext();
                    oCtx.setProperty("subject", oItem.subject);
                    oCtx.setProperty("recipient", oItem.recipient);
                    oCtx.setProperty("isStarred", oItem.isStarred);
                }
            });

            if (!bChanged) {
                this.getView().setBusy(false);
                this._switchToReadMode();
                return;
            }

            oModel.submitBatch("$auto").then(function () {
                this.getView().setBusy(false);
                this.getView().getModel("localModelBackup").setProperty("/MyMailData", JSON.parse(JSON.stringify(aWorkingData)));
                this._switchToReadMode();
                MessageToast.show("Saved successfully.");
            }.bind(this)).catch(function() {
                this.getView().setBusy(false);
                MessageToast.show("Error saving changes.");
            }.bind(this));
        },

        onCancel: function () {
            var aOriginalData = this.getView().getModel("localModelBackup").getProperty("/MyMailData");
            this.getView().getModel("localModel").setProperty("/MyMailData", JSON.parse(JSON.stringify(aOriginalData)));
            this._switchToReadMode();
            MessageToast.show("Cancelled");
        },

        _switchToReadMode: function () {
            this.byId("saveButton").setVisible(false);
            this.byId("cancelButton").setVisible(false);
            this.byId("editButton").setVisible(true);
            this.rebindTable(this.oReadOnlyTemplate);
        }
    });
});