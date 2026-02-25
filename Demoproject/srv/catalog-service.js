const cds = require("@sap/cds");
const ExcelJS = require("exceljs");
const templatedownload = require("./templatedownload.json")

function decryptFileContent(encryptedText) {
    const base64Content = Buffer.from(encryptedText, "base64").toString("utf8");
    return Buffer.from(base64Content, "base64");
}

module.exports = cds.service.impl(async function () {

    const { Products, ETBlanketTemplates, FileUploads } = this.entities;

    const northwindSrv = await cds.connect.to("NorthWind");
    const db = await cds.connect.to("db");

    //  Remote service read (NorthWind)
    this.on("READ", Products, async (req) => {
        return northwindSrv.run(req.query);
    });

    //  Local DB read (ETBlanketTemplates)
    this.on("READ", ETBlanketTemplates, async (req) => {
        return db.run(req.query);
    });

    //  Local DB read (FileUploads)
    this.on("READ", FileUploads, async (req) => {
        return db.run(req.query);
    });

    //  BEFORE uploadFile validation
    this.before("uploadFile", (req) => {

        if (!req.data.fileName) {
            return req.reject(400, "File name missing!");
        }

        if (req.data.fileName.toLowerCase().endsWith(".exe")) {
            return req.reject(400, "Executable files are not allowed!");
        }
    });

    //  Download Template Action (Excel Generate)
    // this.on("downloadTemplate", async (req) => {
    //     try {
    //         const workbook = new ExcelJS.Workbook();
    //         const sheet = workbook.addWorksheet("ETBlanketTemplate");

    //         const aColumns = [
    //             { key: "attachments", label: "Attachments" },
    //             { key: "jobsubjobcode", label: "Job Sub Job Code" },
    //             { key: "jobsubjobCodeDescrition", label: "Job Description" },
    //             { key: "effectiveDate", label: "Effective Date" },
    //             { key: "projectExternalCode", label: "Project External Code" },
    //             { key: "projectName", label: "Project Name" },
    //             { key: "expirationDate", label: "Expiration Date" },
    //             { key: "policyNumber", label: "Policy Number" },
    //             { key: "etpDescription", label: "ETP Description" },
    //             { key: "etpJustification", label: "ETP Justification" },
    //             { key: "etpCost", label: "ETP Cost" },
    //             { key: "etpCurrency", label: "ETP Currency" },
    //             { key: "jobReimbursible", label: "Job Reimbursible" },
    //             { key: "approvers", label: "Approvers" },
    //             { key: "comments", label: "Comments" },
    //             { key: "reference", label: "Reference" },
    //             { key: "system", label: "System" }
    //         ];

    //         //  Add Header Row
    //         sheet.addRow(aColumns.map(col => col.label));

    //         //  Bold Header
    //         sheet.getRow(1).font = { bold: true };

    //         //  Set width
    //         aColumns.forEach((col, index) => {
    //             sheet.getColumn(index + 1).width = 25;
    //         });

    //         //  Generate Buffer
    //         const buffer = await workbook.xlsx.writeBuffer();

    //         return Buffer.from(buffer).toString("base64");

    //     } catch (err) {
    //         console.log("Excel Template Error:", err);
    //         return req.reject(500, "Excel template generation failed!");
    //     }

    // });

//  Download Template Action maping to other file (Excel Generate)
    this.on("downloadTemplate", async (req) => {
    try {
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet("ETBlanketTemplate");

        //  Load from JSON
        const aColumns = templatedownload;

        //  Add Header Row
        sheet.addRow(aColumns.map(col => col.label));

        //  Bold Header
        sheet.getRow(1).font = { bold: true };

        //  Set width
        aColumns.forEach((col, index) => {
            sheet.getColumn(index + 1).width = 25;
        });

        //  Generate Buffer
        const buffer = await workbook.xlsx.writeBuffer();

        return Buffer.from(buffer).toString("base64");

    } catch (err) {
        console.log("Excel Template Error:", err);
        return req.reject(500, "Excel template generation failed!");
    }
});


    //  Upload Action
    this.on("uploadFile", async (req) => {
    const { fileName, mimeType, fileContent } = req.data;

    if (!fileName || !fileContent) {
        return req.reject(400, "File data missing!");
    }

    try {
        const decryptedBinary = decryptFileContent(fileContent);

        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(decryptedBinary);

        const sheet = workbook.getWorksheet(1);

        let aData = [];

        sheet.eachRow((row, rowNumber) => {
            if (rowNumber === 1) return; // skip header row

            aData.push({
                attachments: row.getCell(1).value,
                jobsubjobcode: row.getCell(2).value,
                jobsubjobCodeDescrition: row.getCell(3).value,
                effectiveDate: row.getCell(4).value,
                projectExternalCode: row.getCell(5).value,
                projectName: row.getCell(6).value,
                expirationDate: row.getCell(7).value,
                policyNumber: row.getCell(8).value,
                etpDescription: row.getCell(9).value,
                etpJustification: row.getCell(10).value,
                etpCost: row.getCell(11).value,
                etpCurrency: row.getCell(12).value,
                jobReimbursible: row.getCell(13).value,
                approvers: row.getCell(14).value,
                comments: row.getCell(15).value,
                reference: row.getCell(16).value,
                system: row.getCell(17).value
            });
        });

        await INSERT.into(ETBlanketTemplates).entries(aData);

        return "Excel Uploaded & Data Inserted Successfully!";

    } catch (err) {
        console.error("Upload Error:", err);
        return req.reject(500, "Upload failed: " + err.message);
    }
});

});
