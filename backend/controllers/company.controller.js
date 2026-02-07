import { Company } from "../models/company.model.js";


// ================= REGISTER COMPANY =================

export const registerCompany = async (req, res) => {
  try {

    // ROLE CHECK
    if (req.user.role !== "recruiter") {
      return res.status(403).json({
        message: "Only recruiter can register company",
        success: false
      });
    }

    const { companyName } = req.body;

    if (!companyName) {
      return res.status(400).json({
        message: "Company name is required",
        success: false,
      });
    }

    // Case-insensitive check
    const existingCompany = await Company.findOne({
      name: { $regex: `^${companyName}$`, $options: "i" }
    });

    if (existingCompany) {
      return res.status(400).json({
        message: "Company already exists",
        success: false,
      });
    }

    const company = await Company.create({
      name: companyName.trim(),
      userId: req.user.userId,
    });

    return res.status(201).json({
      message: "Company registered successfully",
      success: true,
      company,
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Server error",
      success: false
    });
  }
};


// ================= GET USER COMPANIES =================

export const getCompany = async (req, res) => {
  try {

    const userId = req.user.userId;

    const companies = await Company.find({ userId })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Company fetched successfully",
      success: true,
      companies,
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Server error",
      success: false
    });
  }
};


// ================= GET COMPANY BY ID =================

export const getCompanyById = async (req, res) => {
  try {

    const companyId = req.params.id;

    const company = await Company.findById(companyId);

    if (!company) {
      return res.status(404).json({
        message: "Company not found",
        success: false,
      });
    }

    return res.status(200).json({
      message: "Company fetched successfully",
      success: true,
      company,
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Server error",
      success: false
    });
  }
};


// ================= UPDATE COMPANY =================

export const updateCompany = async (req, res) => {
  try {

    // ROLE CHECK
    if (req.user.role !== "recruiter") {
      return res.status(403).json({
        message: "Only recruiter can update company",
        success: false
      });
    }

    const { name, description, website, location } = req.body;

    const company = await Company.findById(req.params.id);

    if (!company) {
      return res.status(404).json({
        message: "Company not found",
        success: false,
      });
    }

    // OWNERSHIP CHECK
    if (company.userId.toString() !== req.user.userId) {
      return res.status(403).json({
        message: "You are not authorized to update this company",
        success: false
      });
    }

    // Update only provided fields
    if (name) company.name = name.trim();
    if (description) company.description = description;
    if (website) company.website = website;
    if (location) company.location = location;

    await company.save();

    return res.status(200).json({
      message: "Company information updated successfully",
      company,
      success: true,
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Server error",
      success: false
    });
  }
};
