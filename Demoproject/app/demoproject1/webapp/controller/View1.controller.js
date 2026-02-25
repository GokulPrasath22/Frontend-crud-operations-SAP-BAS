// sap.ui.define([
//     "sap/ui/core/mvc/Controller",
//     "sap/ui/export/Spreadsheet",
//     "sap/ui/export/library",
//     "sap/m/MessageToast",
//     "sap/ui/core/Fragment",
//     "sap/ui/core/BusyIndicator"
// ], function (Controller, Spreadsheet, exportLibrary, MessageToast, Fragment, BusyIndicator) {
//     "use strict";

//     var EdmType = exportLibrary.EdmType;

//     return Controller.extend("demoproject1.controller.View1", {

//         onDownload: function () {
//             var oTable = this.byId("uiTable");
//             var oBinding = oTable.getBinding("rows");

//             if (!oBinding) {
//                 MessageToast.show("No data found to download!");
//                 return;
//             }

//             var aCols = [
//                 { label: "Attachments", property: "attachments", type: EdmType.String },
//                 { label: "Job Code", property: "jobsubjobcode", type: EdmType.String },
//                 { label: "Job Description", property: "jobsubjobCodeDescrition", type: EdmType.String },
//                 { label: "Effective Date", property: "effectiveDate", type: EdmType.Date },
//                 { label: "Project Code", property: "projectExternalCode", type: EdmType.String },
//                 { label: "Project Name", property: "projectName", type: EdmType.String },
//                 { label: "Expiration Date", property: "expirationDate", type: EdmType.String },
//                 { label: "Policy Number", property: "policyNumber", type: EdmType.String },
//                 { label: "ETP Description", property: "etpDescription", type: EdmType.String },
//                 { label: "ETP Justification", property: "etpJustification", type: EdmType.String },
//                 { label: "ETP Cost", property: "etpCost", type: EdmType.Number },
//                 { label: "Currency", property: "etpCurrency", type: EdmType.String },
//                 { label: "Reimbursible", property: "jobReimbursible", type: EdmType.Boolean },
//                 { label: "Approvers", property: "approvers", type: EdmType.String },
//                 { label: "Comments", property: "comments", type: EdmType.String },
//                 { label: "Reference", property: "reference", type: EdmType.String },
//                 { label: "System", property: "system", type: EdmType.String }
//             ];

//             var oSettings = {
//                 workbook: {
//                     columns: aCols
//                 },
//                 dataSource: oBinding,
//                 fileName: "ETBlanketTemplates.xlsx"
//             };

//             var oSheet = new Spreadsheet(oSettings);

//             oSheet.build()
//                 .then(function () {
//                     MessageToast.show("Excel Downloaded Successfully!");
//                 })
//                 .catch(function (oError) {
//                     console.error(oError);
//                     MessageToast.show("Download Failed!");
//                 })
//                 .finally(function () {
//                     oSheet.destroy();
//                 });
//         },

//         onUpload: function () {
//             var oView = this.getView();

//             if (!this._oUploadDialog) {
//                 Fragment.load({
//                     id: oView.getId(),
//                     name: "demoproject1.view.fragment.UploadDialog",
//                     controller: this
//                 }).then(function (oDialog) {
//                     this._oUploadDialog = oDialog;
//                     oView.addDependent(oDialog);
//                     oDialog.open();
//                 }.bind(this));
//             } else {
//                 this._oUploadDialog.open();
//             }
//         },

//         onCloseUploadDialog: function () {
//             this._selectedFile = null;
//             this._oUploadDialog.close();
//         },

//        onFileChange: function (oEvent) {
//     this._selectedFile = oEvent.getParameter("files")[0];

//     if (this._selectedFile) {
//         MessageToast.show("Selected File: " + this._selectedFile.name);
//     }
// },

// onUploadDialog: function () {
//     var oFile = this._selectedFile;

//     if (!oFile) {
//         MessageToast.show("Please select a file first!");
//         return;
//     }

//     var oReader = new FileReader();

//     oReader.onload = function (e) {

//         var sContent = e.target.result.split(",")[1];

//         var sEncrypted = btoa(sContent); // dummy encrypt

//         this._executeCAPUpload(oFile.name, oFile.type, sEncrypted);

//     }.bind(this);

//     oReader.readAsDataURL(oFile);
// },

// _executeCAPUpload: function (fileName, mimeType, fileContent) {

//     var oModel = this.getOwnerComponent().getModel();
//     var oAction = oModel.bindContext("/uploadFile(...)");

//     oAction.setParameter("fileName", fileName);
//     oAction.setParameter("mimeType", mimeType);
//     oAction.setParameter("fileContent", fileContent);

//     oAction.execute()
//         .then(function () {
//     MessageToast.show("File Uploaded Successfully!");

//     var oTable = this.byId("uiTable");
//     var oBinding = oTable.getBinding("rows");

//     if (oBinding) {
//         oBinding.requestRefresh(); 
//     }

//     this._oUploadDialog.close();
// }.bind(this))


//         .catch(function (oError) {
//             console.log(oError);
//             MessageToast.show("Upload Failed!");
//         });
// },


//  _base64ToBlob: function (base64, contentType) {
//             contentType = contentType || "";
//             var sliceSize = 512;

//             var byteCharacters = atob(base64);
//             var byteArrays = [];

//             for (var offset = 0; offset < byteCharacters.length; offset += sliceSize) {
//                 var slice = byteCharacters.slice(offset, offset + sliceSize);

//                 var byteNumbers = new Array(slice.length);
//                 for (var i = 0; i < slice.length; i++) {
//                     byteNumbers[i] = slice.charCodeAt(i);
//                 }

//                 var byteArray = new Uint8Array(byteNumbers);
//                 byteArrays.push(byteArray);
//             }

//             return new Blob(byteArrays, { type: contentType });
//         },

// onDownloadTemplate: function () {
//     var oModel = this.getOwnerComponent().getModel();

//     var oAction = oModel.bindContext("/downloadTemplate(...)");

//     oAction.execute().then(function () {

//         var oResult = oAction.getBoundContext().getObject();
//         var sBase64 = oResult.value;

//         var blob = this._base64ToBlob(
//             sBase64,
//             "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
//         );

//         var link = document.createElement("a");
//         link.href = URL.createObjectURL(blob);
//         link.download = "ETBlanketTemplate.xlsx";
//         link.click();

//         sap.m.MessageToast.show("Template Downloaded Successfully!");

//     }.bind(this)).catch(function (oError) {
//         console.log(oError);
//         sap.m.MessageToast.show("Template Download Failed!");
//     });
// },

//   //  Open Create Dialog
//         onCreate: function () {
//             var oView = this.getView();

//             if (!this._oCreateDialog) {
//                 Fragment.load({
//                     id: oView.getId(), //  important for Fragment.byId
//                     name: "demoproject1.view.fragment.CreateDialog",
//                     controller: this
//                 }).then(function (oDialog) {
//                     this._oCreateDialog = oDialog;
//                     oView.addDependent(oDialog);
//                     oDialog.open();
//                 }.bind(this));
//             } else {
//                 this._oCreateDialog.open();
//             }
//         },

//         //  Cancel Button
//         onDialogCancel: function () {
//             if (this._oCreateDialog) {
//                 this._oCreateDialog.close();
//             }
//         },

//         //  Create Button (Insert into Table + Close Dialog)
//         onDialogCreate: function () {
//             var oModel = this.getOwnerComponent().getModel();
//             var oView = this.getView();

//             //  Get Input Values
//             var sAttachments = Fragment.byId(oView.getId(), "inattachments").getValue();
//             var sJobcode = Fragment.byId(oView.getId(), "injobcode").getValue();
//             var sJobDescrition = Fragment.byId(oView.getId(), "injobDescrition").getValue();
//             var sEffectiveDate = Fragment.byId(oView.getId(), "ineffectiveDate").getValue();
//             var sProjectCode = Fragment.byId(oView.getId(), "inprojectCode").getValue();
//             var sProjectName = Fragment.byId(oView.getId(), "inprojectName").getValue();
//             var sExpirationDate = Fragment.byId(oView.getId(), "inexpirationDate").getValue();
//             var sPolicyNumber = Fragment.byId(oView.getId(), "inpolicyNumber").getValue();
//             var sEtpDescription = Fragment.byId(oView.getId(), "inetpDescription").getValue();
//             var sEtpJustification = Fragment.byId(oView.getId(), "inetpJustification").getValue();
//             var sEtpCost = Fragment.byId(oView.getId(), "inetpCost").getValue();
//             var sEtpCurrency = Fragment.byId(oView.getId(), "inetpCurrency").getValue();
//             var sJobReimbursible = Fragment.byId(oView.getId(), "injobReimbursible").getValue();
//             var sApprovers = Fragment.byId(oView.getId(), "inapprovers").getValue();
//             var sComments = Fragment.byId(oView.getId(), "incomments").getValue();
//             var sReference = Fragment.byId(oView.getId(), "inreference").getValue();
//             var sSystem = Fragment.byId(oView.getId(), "insystem").getValue();

//             //  Validation
//             if (!sSystem) {
//                 MessageToast.show("System is mandatory!");
//                 return;
//             }

//             //  Payload
//             var oPayload = {
//                 attachments: sAttachments,
//                 jobsubjobcode: sJobcode,
//                 jobsubjobCodeDescrition: sJobDescrition,
//                 effectiveDate: sEffectiveDate,
//                 projectExternalCode: sProjectCode,
//                 projectName: sProjectName,
//                 expirationDate: sExpirationDate,
//                 policyNumber: sPolicyNumber,
//                 etpDescription: sEtpDescription,
//                 etpJustification: sEtpJustification,
//                 etpCost: sEtpCost,
//                 etpCurrency: sEtpCurrency,
//                 jobReimbursible: sJobReimbursible,
//                 approvers: sApprovers,
//                 comments: sComments,
//                 reference: sReference,
//                 system: sSystem
//             };

//             //  Create Using OData V4 Best Practice
//             var oListBinding = oModel.bindList("/ETBlanketTemplates");
//             var oContext = oListBinding.create(oPayload);

//             oContext.created().then(function () {

//                 MessageToast.show("Created Successfully!");

//                 //  Refresh Table
//                 var oTable = this.byId("uiTable");
//                 var oBinding = oTable.getBinding("rows");
//                 if (oBinding) {
//                     oBinding.requestRefresh();
//                 }

//                 //  Close Dialog
//                 this._oCreateDialog.close();

//                 //   Clear Inputs
//                 Fragment.byId(oView.getId(), "inattachments").setValue("");
//                 Fragment.byId(oView.getId(), "injobcode").setValue("");
//                 Fragment.byId(oView.getId(), "injobDescrition").setValue("");
//                 Fragment.byId(oView.getId(), "ineffectiveDate").setValue("");
//                 Fragment.byId(oView.getId(), "inprojectCode").setValue("");
//                 Fragment.byId(oView.getId(), "inprojectName").setValue("");
//                 Fragment.byId(oView.getId(), "inexpirationDate").setValue("");
//                 Fragment.byId(oView.getId(), "inpolicyNumber").setValue("");
//                 Fragment.byId(oView.getId(), "inetpDescription").setValue("");
//                 Fragment.byId(oView.getId(), "inetpJustification").setValue("");
//                 Fragment.byId(oView.getId(), "inetpCost").setValue("");
//                 Fragment.byId(oView.getId(), "inetpCurrency").setValue("");
//                 Fragment.byId(oView.getId(), "injobReimbursible").setValue("");
//                 Fragment.byId(oView.getId(), "inapprovers").setValue("");
//                 Fragment.byId(oView.getId(), "incomments").setValue("");
//                 Fragment.byId(oView.getId(), "inreference").setValue("");
//                 Fragment.byId(oView.getId(), "insystem").setValue("");

//             }.bind(this)).catch(function (oError) {
//                 console.log("Create Failed Error:", oError);
//                 MessageToast.show("Create Failed!");
//             });
//         }


//     });
// });




sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/export/Spreadsheet",
    "sap/ui/export/library",
    "sap/m/MessageToast",
    "sap/ui/core/Fragment",
    "sap/ui/core/BusyIndicator"
], function (Controller, Spreadsheet, exportLibrary, MessageToast, Fragment, BusyIndicator) {
    "use strict";

    var EdmType = exportLibrary.EdmType;

    return Controller.extend("demoproject1.controller.View1", {

        // ===============================
        // PROMISE HELPERS (Reusable)
        // ===============================
        _readPromise: function (oModel, sPath) {
            return new Promise((resolve, reject) => {
                oModel.read(sPath, {
                    success: (oData) => resolve(oData),
                    error: (oError) => reject(oError)
                });
            });
        },

        _createPromise: function (oModel, sPath, oPayload) {
            return new Promise((resolve, reject) => {
                oModel.create(sPath, oPayload, {
                    success: (oData) => resolve(oData),
                    error: (oError) => reject(oError)
                });
            });
        },

        _updatePromise: function (oModel, sPath, oPayload) {
            return new Promise((resolve, reject) => {
                oModel.update(sPath, oPayload, {
                    success: (oData) => resolve(oData),
                    error: (oError) => reject(oError)
                });
            });
        },

        _deletePromise: function (oModel, sPath) {
            return new Promise((resolve, reject) => {
                oModel.remove(sPath, {
                    success: () => resolve(),
                    error: (oError) => reject(oError)
                });
            });
        },

        // ===============================
        // DOWNLOAD EXCEL
        // ===============================
        onDownload: function () {
            var oTable = this.byId("uiTable");
            var oBinding = oTable.getBinding("rows");

            if (!oBinding) {
                MessageToast.show("No data found to download!");
                return;
            }

            var aCols = [
                { label: "Attachments", property: "attachments", type: EdmType.String },
                { label: "Job Code", property: "jobsubjobcode", type: EdmType.String },
                { label: "Job Description", property: "jobsubjobCodeDescrition", type: EdmType.String },
                { label: "Effective Date", property: "effectiveDate", type: EdmType.Date },
                { label: "Project Code", property: "projectExternalCode", type: EdmType.String },
                { label: "Project Name", property: "projectName", type: EdmType.String },
                { label: "Expiration Date", property: "expirationDate", type: EdmType.String },
                { label: "Policy Number", property: "policyNumber", type: EdmType.String },
                { label: "ETP Description", property: "etpDescription", type: EdmType.String },
                { label: "ETP Justification", property: "etpJustification", type: EdmType.String },
                { label: "ETP Cost", property: "etpCost", type: EdmType.Number },
                { label: "Currency", property: "etpCurrency", type: EdmType.String },
                { label: "Reimbursible", property: "jobReimbursible", type: EdmType.Boolean },
                { label: "Approvers", property: "approvers", type: EdmType.String },
                { label: "Comments", property: "comments", type: EdmType.String },
                { label: "Reference", property: "reference", type: EdmType.String },
                { label: "System", property: "system", type: EdmType.String }
            ];

            var oSettings = {
                workbook: {
                    columns: aCols
                },
                dataSource: oBinding,
                fileName: "ETBlanketTemplates.xlsx"
            };

            var oSheet = new Spreadsheet(oSettings);

            oSheet.build()
                .then(function () {
                    MessageToast.show("Excel Downloaded Successfully!");
                })
                .catch(function (oError) {
                    console.error(oError);
                    MessageToast.show("Download Failed!");
                })
                .finally(function () {
                    oSheet.destroy();
                });
        },

        // ===============================
        // OPEN UPLOAD DIALOG
        // ===============================
        onUpload: function () {
            var oView = this.getView();

            if (!this._oUploadDialog) {
                Fragment.load({
                    id: oView.getId(),
                    name: "demoproject1.view.fragment.UploadDialog",
                    controller: this
                }).then(function (oDialog) {
                    this._oUploadDialog = oDialog;
                    oView.addDependent(oDialog);
                    oDialog.open();
                }.bind(this));
            } else {
                this._oUploadDialog.open();
            }
        },

        // ===============================
        // CLOSE UPLOAD DIALOG
        // ===============================
        onCloseUploadDialog: function () {
            this._selectedFile = null;
            this._oUploadDialog.close();
        },

        // ===============================
        // FILE CHANGE EVENT
        // ===============================
        onFileChange: function (oEvent) {
            this._selectedFile = oEvent.getParameter("files")[0];

            if (this._selectedFile) {
                MessageToast.show("Selected File: " + this._selectedFile.name);
            }
        },

        // ===============================
        // UPLOAD BUTTON INSIDE DIALOG
        // ===============================
        onUploadDialog: function () {
            var oFile = this._selectedFile;

            if (!oFile) {
                MessageToast.show("Please select a file first!");
                return;
            }

            var oReader = new FileReader();

            oReader.onload = function (e) {
                var sContent = e.target.result.split(",")[1];
                var sEncrypted = btoa(sContent); // dummy encryption

                this._executeCAPUpload(oFile.name, oFile.type, sEncrypted);
            }.bind(this);

            oReader.readAsDataURL(oFile);
        },

        // ===============================
        // EXECUTE CAP UPLOAD ACTION (ASYNC)
        // ===============================
        _executeCAPUpload: async function (fileName, mimeType, fileContent) {
            try {
                BusyIndicator.show(0);

                var oModel = this.getOwnerComponent().getModel();
                var oAction = oModel.bindContext("/uploadFile(...)");

                oAction.setParameter("fileName", fileName);
                oAction.setParameter("mimeType", mimeType);
                oAction.setParameter("fileContent", fileContent);

                await oAction.execute();

                MessageToast.show("File Uploaded Successfully!");

                var oTable = this.byId("uiTable");
                var oBinding = oTable.getBinding("rows");

                if (oBinding) {
                    oBinding.requestRefresh();
                }

                this._oUploadDialog.close();

            } catch (oError) {
                console.log(oError);
                MessageToast.show("Upload Failed!");
            } finally {
                BusyIndicator.hide();
            }
        },

        // ===============================
        // BASE64 TO BLOB FUNCTION
        // ===============================
        _base64ToBlob: function (base64, contentType) {
            contentType = contentType || "";
            var sliceSize = 512;

            var byteCharacters = atob(base64);
            var byteArrays = [];

            for (var offset = 0; offset < byteCharacters.length; offset += sliceSize) {
                var slice = byteCharacters.slice(offset, offset + sliceSize);

                var byteNumbers = new Array(slice.length);
                for (var i = 0; i < slice.length; i++) {
                    byteNumbers[i] = slice.charCodeAt(i);
                }

                var byteArray = new Uint8Array(byteNumbers);
                byteArrays.push(byteArray);
            }

            return new Blob(byteArrays, { type: contentType });
        },

        // ===============================
        // DOWNLOAD TEMPLATE FROM BACKEND
        // ===============================
        onDownloadTemplate: async function () {
            try {
                BusyIndicator.show(0);

                var oModel = this.getOwnerComponent().getModel();
                var oAction = oModel.bindContext("/downloadTemplate(...)");

                await oAction.execute();

                var oResult = oAction.getBoundContext().getObject();
                var sBase64 = oResult.value;

                var blob = this._base64ToBlob(
                    sBase64,
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                );

                var link = document.createElement("a");
                link.href = URL.createObjectURL(blob);
                link.download = "ETBlanketTemplate.xlsx";
                link.click();

                MessageToast.show("Template Downloaded Successfully!");

            } catch (oError) {
                console.log(oError);
                MessageToast.show("Template Download Failed!");
            } finally {
                BusyIndicator.hide();
            }
        },

        // ===============================
        // OPEN CREATE DIALOG
        // ===============================
        onCreate: function () {
            var oView = this.getView();

            if (!this._oCreateDialog) {
                Fragment.load({
                    id: oView.getId(),
                    name: "demoproject1.view.fragment.CreateDialog",
                    controller: this
                }).then(function (oDialog) {
                    this._oCreateDialog = oDialog;
                    oView.addDependent(oDialog);
                    oDialog.open();
                }.bind(this));
            } else {
                this._oCreateDialog.open();
            }
        },

        // ===============================
        // CANCEL CREATE DIALOG
        // ===============================
        onDialogCancel: function () {
            if (this._oCreateDialog) {
                this._oCreateDialog.close();
            }
        },

        // ===============================
        // CREATE DATA (ASYNC PROMISE)
        // ===============================
        onDialogCreate: async function () {
            var oModel = this.getOwnerComponent().getModel();
            var oView = this.getView();

            try {
                BusyIndicator.show(0);

                var sAttachments = Fragment.byId(oView.getId(), "inattachments").getValue();
                var sJobcode = Fragment.byId(oView.getId(), "injobcode").getValue();
                var sJobDescrition = Fragment.byId(oView.getId(), "injobDescrition").getValue();
                var sEffectiveDate = Fragment.byId(oView.getId(), "ineffectiveDate").getValue();
                var sProjectCode = Fragment.byId(oView.getId(), "inprojectCode").getValue();
                var sProjectName = Fragment.byId(oView.getId(), "inprojectName").getValue();
                var sExpirationDate = Fragment.byId(oView.getId(), "inexpirationDate").getValue();
                var sPolicyNumber = Fragment.byId(oView.getId(), "inpolicyNumber").getValue();
                var sEtpDescription = Fragment.byId(oView.getId(), "inetpDescription").getValue();
                var sEtpJustification = Fragment.byId(oView.getId(), "inetpJustification").getValue();
                var sEtpCost = Fragment.byId(oView.getId(), "inetpCost").getValue();
                var sEtpCurrency = Fragment.byId(oView.getId(), "inetpCurrency").getValue();
                var sJobReimbursible = Fragment.byId(oView.getId(), "injobReimbursible").getValue();
                var sApprovers = Fragment.byId(oView.getId(), "inapprovers").getValue();
                var sComments = Fragment.byId(oView.getId(), "incomments").getValue();
                var sReference = Fragment.byId(oView.getId(), "inreference").getValue();
                var sSystem = Fragment.byId(oView.getId(), "insystem").getValue();

                if (!sSystem) {
                    MessageToast.show("System is mandatory!");
                    return;
                }

                var oPayload = {
                    attachments: sAttachments,
                    jobsubjobcode: sJobcode,
                    jobsubjobCodeDescrition: sJobDescrition,
                    effectiveDate: sEffectiveDate,
                    projectExternalCode: sProjectCode,
                    projectName: sProjectName,
                    expirationDate: sExpirationDate,
                    policyNumber: sPolicyNumber,
                    etpDescription: sEtpDescription,
                    etpJustification: sEtpJustification,
                    etpCost: sEtpCost,
                    etpCurrency: sEtpCurrency,
                    jobReimbursible: sJobReimbursible,
                    approvers: sApprovers,
                    comments: sComments,
                    reference: sReference,
                    system: sSystem
                };

                // OData V4 create
                var oListBinding = oModel.bindList("/ETBlanketTemplates");
                var oContext = oListBinding.create(oPayload);

                await oContext.created();

                MessageToast.show("Created Successfully!");

                var oTable = this.byId("uiTable");
                var oBinding = oTable.getBinding("rows");

                if (oBinding) {
                    oBinding.requestRefresh();
                }

                this._oCreateDialog.close();

                // Clear Inputs
                Fragment.byId(oView.getId(), "inattachments").setValue("");
                Fragment.byId(oView.getId(), "injobcode").setValue("");
                Fragment.byId(oView.getId(), "injobDescrition").setValue("");
                Fragment.byId(oView.getId(), "ineffectiveDate").setValue("");
                Fragment.byId(oView.getId(), "inprojectCode").setValue("");
                Fragment.byId(oView.getId(), "inprojectName").setValue("");
                Fragment.byId(oView.getId(), "inexpirationDate").setValue("");
                Fragment.byId(oView.getId(), "inpolicyNumber").setValue("");
                Fragment.byId(oView.getId(), "inetpDescription").setValue("");
                Fragment.byId(oView.getId(), "inetpJustification").setValue("");
                Fragment.byId(oView.getId(), "inetpCost").setValue("");
                Fragment.byId(oView.getId(), "inetpCurrency").setValue("");
                Fragment.byId(oView.getId(), "injobReimbursible").setValue("");
                Fragment.byId(oView.getId(), "inapprovers").setValue("");
                Fragment.byId(oView.getId(), "incomments").setValue("");
                Fragment.byId(oView.getId(), "inreference").setValue("");
                Fragment.byId(oView.getId(), "insystem").setValue("");

            } catch (oError) {
                console.log("Create Failed Error:", oError);
                MessageToast.show("Create Failed!");
            } finally {
                BusyIndicator.hide();
            }
        }

    });
});
