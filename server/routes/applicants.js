
import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import db from "../db.js";


const uploadDir = path.join(process.cwd(), "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueName =
            Date.now() + "-" + Math.round(Math.random() * 1e9);

        cb(null, uniqueName + path.extname(file.originalname).toLowerCase());
    }
});

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        const allowed = /\.(pdf|jpg|jpeg|png)$/i.test(file.originalname);

        if (allowed) {
            cb(null, true);
        } else {
            const error = new Error("Only PDF, JPG, JPEG and PNG files are allowed.");
            error.status = 400;
            cb(error);
        }
    }
});


const router = express.Router();

// GET ALL APPLICANTS
router.get("/", async (req, res) => {
    try {
        const result = await db.query(
            "SELECT * FROM applicants ORDER BY created_at ASC"
        );

        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Failed to fetch applicants" });
    }
});


// ADD APPLICANT
// Used by both the student application form and admin form

router.post(
    "/",
    upload.fields([
        { name: "identity", maxCount: 1 },
        { name: "certificate", maxCount: 1 },
        { name: "photo", maxCount: 1 }
    ]),
    async (req, res) => {
        try {
            const {
                name,
                age,
                gender,
                dob,
                email,
                phone,
                address,
                emergencyContact,
                programme,
                course,
                studyOption,
                status
            } = req.body;

            const isStudentApplication = req.is("multipart/form-data");

            // COMMON VALIDATION
            if (!name || !email || !phone || !programme) {
                return res.status(400).json({
                    message: "Name, email, phone and programme are required."
                });
            }

            let identityDocument = null;
            let academicCertificate = null;
            let passportPhoto = null;

            // STUDENT APPLICATION
            if (isStudentApplication) {
                const files = req.files || {};

                if (
                    !age || !gender || !dob || !address ||
                    !emergencyContact || !course || !studyOption
                ) {
                    return res.status(400).json({
                        message: "Please complete all student application fields."
                    });
                }

                if (
                    !files.identity?.[0] ||
                    !files.certificate?.[0] ||
                    !files.photo?.[0]
                ) {
                    return res.status(400).json({
                        message: "Please upload all three required documents."
                    });
                }

                identityDocument = files.identity[0].filename;
                academicCertificate = files.certificate[0].filename;
                passportPhoto = files.photo[0].filename;
            }

            // ADMIN APPLICATION
            const applicantStatus = isStudentApplication
                ? "pending"
                : (status || "pending");

            if (!["pending", "accepted", "rejected"].includes(applicantStatus)) {
                return res.status(400).json({
                    message: "Invalid applicant status."
                });
            }

            const result = await db.query(
                `INSERT INTO applicants (
                    name,
                    age,
                    gender,
                    dob,
                    email,
                    phone,
                    emergency_contact,
                    address,
                    programme,
                    course,
                    study_option,
                    identity_document,
                    academic_certificate,
                    passport_photo,
                    status
                )
                VALUES (
                    $1, $2, $3, $4, $5, $6, $7,
                    $8, $9, $10, $11, $12, $13, $14, $15
                )
                RETURNING *`,
                [
                    name.trim(),
                    age ? Number(age) : null,
                    gender || null,
                    dob || null,
                    email.trim().toLowerCase(),
                    phone.trim(),
                    emergencyContact || null,
                    address || null,
                    programme,
                    course || null,
                    studyOption || null,
                    identityDocument,
                    academicCertificate,
                    passportPhoto,
                    applicantStatus
                ]
            );

            res.status(201).json({
                message: isStudentApplication
                    ? "Student application submitted successfully!"
                    : "Applicant added successfully!",
                applicant: result.rows[0]
            });

        }
        catch (error) {
            console.error("========== APPLICANT SAVE ERROR ==========");
            console.error("Message:", error.message);
            console.error("Code:", error.code);
            console.error("Detail:", error.detail);
            console.error("Table:", error.table);
            console.error("Column:", error.column);
            console.error("Constraint:", error.constraint);
            console.error("==========================================");

            if (error.code === "23505") {
                return res.status(409).json({
                    message: "An applicant with this email already exists."
                });
            }

            res.status(500).json({
                message: "Failed to save applicant.",
                error: error.message
            });
        }

    }
);


// UPDATE APPLICANT STATUS
router.patch("/:id/status", async (req, res) => {
    try {
        const { status } = req.body;

        if (!["pending", "accepted", "rejected"].includes(status)) {
            return res.status(400).json({
                message: "Invalid applicant status"
            });
        }

        const result = await db.query(
            `UPDATE applicants
             SET status = $1
             WHERE id = $2
             RETURNING *`,
            [status, req.params.id]
        );

        if (!result.rows.length) {
            return res.status(404).json({
                message: "Applicant not found"
            });
        }

        res.json({
            message: "Status updated",
            applicant: result.rows[0]
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to update status"
        });
    }
});


// EDIT APPLICANT DETAILS

router.put("/:id", async (req, res) => {
    try {
        const {
            name,
            email,
            phone,
            programme,
            status
        } = req.body;

        if (!name || !email || !phone || !programme) {
            return res.status(400).json({
                message: "Name, email, phone and programme are required."
            });
        }

        if (
            status &&
            !["pending", "accepted", "rejected"].includes(status)
        ) {
            return res.status(400).json({
                message: "Invalid applicant status."
            });
        }

        const result = await db.query(
            `UPDATE applicants
             SET
                name = $1,
                email = $2,
                phone = $3,
                programme = $4,
                status = COALESCE($5, status)
             WHERE id = $6
             RETURNING *`,
            [
                name.trim(),
                email.trim().toLowerCase(),
                phone.trim(),
                programme,
                status || null,
                req.params.id
            ]
        );

        if (!result.rows.length) {
            return res.status(404).json({
                message: "Applicant not found."
            });
        }

        res.json({
            message: "Applicant updated successfully!",
            applicant: result.rows[0]
        });

    } catch (error) {
        console.error("EDIT APPLICANT ERROR:", error);

        if (error.code === "23505") {
            return res.status(409).json({
                message: "This email already belongs to another applicant."
            });
        }

        res.status(500).json({
            message: "Failed to edit applicant."
        });
    }
});



// DELETE APPLICANT
router.delete("/:id", async (req, res) => {
    try {
        const result = await db.query(
            "DELETE FROM applicants WHERE id=$1 RETURNING id",
            [req.params.id]
        );

        if (!result.rows.length) {
            return res.status(404).json({
                message: "Applicant not found"
            });
        }

        res.json({ message: "Applicant deleted successfully" });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to delete applicant"
        });
    }
});

export default router;