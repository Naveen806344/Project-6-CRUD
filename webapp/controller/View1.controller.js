sap.ui.define([
    "sap/ui/core/mvc/Controller"
], function (Controller) {
    "use strict";

    return Controller.extend("com.odata.projectcrud.controller.View1", {

        // Initial Load
        onInit: function () {

            this._oCreateModel = new sap.ui.model.json.JSONModel();

            this._resetForm();
        },

        // Reusable reset method
        _resetForm: function () {

            this._oCreateModel.setData({

                // Backend fields
                EmpId: "",
                EmpName: "",
                Department: "",
                Designation: "",
                Email: "",
                Phone: "",
                Doj: null,
                Status: "",

                // UI fields
                isEmpIdEditable: true,
                empIdState: "None",
                empIdStateText: ""

            });
        },

        // Live validation for Employee ID
        onEmpIdLiveChange: function (oEvent) {

            var sValue = oEvent.getParameter("value");

            // Reset state
            this._oCreateModel.setProperty(
                "/empIdState",
                "None"
            );

            this._oCreateModel.setProperty(
                "/empIdStateText",
                ""
            );

            // Max length validation
            if (sValue.length > 6) {

                this._oCreateModel.setProperty(
                    "/empIdState",
                    "Error"
                );

                this._oCreateModel.setProperty(
                    "/empIdStateText",
                    "Employee ID cannot exceed 6 characters"
                );

                return;
            }

            // Empty value
            if (!sValue) {
                return;
            }

            // Skip duplicate check during edit
            if (!this._oCreateModel.getProperty("/isEmpIdEditable")) {
                return;
            }

            // NAMED ODATA MODEL
            var oModel = this.getView().getModel("odataModel");

            var sPath = "/EmployeeSet('" + sValue + "')";

            // Duplicate check
            oModel.read(sPath, {

                // Employee exists
                success: function () {

                    this._oCreateModel.setProperty(
                        "/empIdState",
                        "Error"
                    );

                    this._oCreateModel.setProperty(
                        "/empIdStateText",
                        "Employee ID already exists"
                    );

                }.bind(this),

                // Employee not found
                error: function () {

                    this._oCreateModel.setProperty(
                        "/empIdState",
                        "None"
                    );

                    this._oCreateModel.setProperty(
                        "/empIdStateText",
                        ""
                    );

                }.bind(this)
            });
        },

        // Open Create Dialog
        onCreate: function () {

            this._resetForm();

            // Create dialog only once
            if (!this._oDialog) {

                this._oDialog = sap.ui.xmlfragment(
                    "com.odata.projectcrud.view.fragment.CreateEmployee",
                    this
                );

                this.getView().addDependent(this._oDialog);
            }

            // Bind model
            this._oDialog.setModel(this._oCreateModel, "create");

            this._oDialog.open();
        },

        // Save Create / Update
        onSave: function () {

            // NAMED ODATA MODEL
            var oModel = this.getView().getModel("odataModel");

            var oData = this._oCreateModel.getData();

            // Clean payload for backend
            var oPayload = {

                EmpId: oData.EmpId,
                EmpName: oData.EmpName,
                Department: oData.Department,
                Designation: oData.Designation,
                Email: oData.Email,
                Phone: oData.Phone,
                Doj: oData.Doj,
                Status: oData.Status
            };

            // Stop save if validation exists
            if (this._oCreateModel.getProperty("/empIdState") === "Error") {
                return;
            }

            // UPDATE
            if (this._editPath) {

                oModel.update(this._editPath, oPayload, {

                    merge: true,

                    success: function () {

                        sap.m.MessageToast.show("Updated Successfully");

                        this._oDialog.close();

                        this._resetForm();

                        oModel.refresh(true);

                    }.bind(this),

                    error: function () {

                        sap.m.MessageToast.show("Update Failed");
                    }
                });

                this._editPath = null;
            }

            // CREATE
            else {

                oModel.create("/EmployeeSet", oPayload, {

                    success: function () {

                        sap.m.MessageToast.show("Created Successfully");

                        this._oDialog.close();

                        this._resetForm();

                        oModel.refresh(true);

                    }.bind(this),

                    error: function () {

                        sap.m.MessageToast.show("Create Failed");
                    }
                });
            }
        },

        // Close dialog
        onCloseDialog: function () {

            if (this._oDialog) {
                this._oDialog.close();
            }
        },

        // Refresh data
        onRefresh: function () {

            // NAMED ODATA MODEL
            var oModel = this.getView().getModel("odataModel");

            oModel.refresh(true);

            sap.m.MessageToast.show("Data Refreshed");
        },

        // Reusable selected item method
        _getSelectedItem: function () {

            return this.byId("empTable").getSelectedItem();
        },

        // Edit employee
        onEdit: function () {

            var oSelected = this._getSelectedItem();

            // Validation
            if (!oSelected) {

                sap.m.MessageToast.show("Select a row first");

                return;
            }

            // IMPORTANT FOR NAMED MODEL
            var oData = oSelected.getBindingContext("odataModel").getObject();

            // Store backend path
            this._editPath = oSelected.getBindingContext("odataModel").getPath();

            // Create dialog only once
            if (!this._oDialog) {

                this._oDialog = sap.ui.xmlfragment(
                    "com.odata.projectcrud.view.fragment.CreateEmployee",
                    this
                );

                this.getView().addDependent(this._oDialog);
            }

            // Set data into model
            this._oCreateModel.setData({

                EmpId: oData.EmpId,
                EmpName: oData.EmpName,
                Department: oData.Department,
                Designation: oData.Designation,
                Email: oData.Email,
                Phone: oData.Phone,
                Doj: oData.Doj,
                Status: oData.Status,

                // UI fields
                isEmpIdEditable: false,
                empIdState: "None",
                empIdStateText: ""
            });

            // Bind model
            this._oDialog.setModel(this._oCreateModel, "create");

            this._oDialog.open();
        },

        // Delete employee
        onDelete: function () {

            var oSelected = this._getSelectedItem();

            // Validation
            if (!oSelected) {

                sap.m.MessageToast.show("Please select a row first");

                return;
            }

            // IMPORTANT FOR NAMED MODEL
            var sPath = oSelected.getBindingContext("odataModel").getPath();

            // NAMED ODATA MODEL
            var oModel = this.getView().getModel("odataModel");

            oModel.remove(sPath, {

                success: function () {

                    sap.m.MessageToast.show("Deleted Successfully");

                    oModel.refresh(true);
                },

                error: function () {

                    sap.m.MessageToast.show("Delete Failed");
                },
            });

        },
onEmployeeSelect: function (oEvent) {

    var oItem = oEvent.getParameter("listItem");
    var oContext = oItem.getBindingContext("odataModel");
console.log(oContext.getObject());
    this.byId("attTable").setBindingContext(oContext);
}
    });
});