const RoommateProfile = require("../models/RoommateProfile");


// Create roommate profile
const createRoommateProfile = async (req, res) => {

    try {

        const {
            age,
            gender,
            occupation,
            budgetMin,
            budgetMax,
            preferredLocation,
            preferredGender,
            smoking,
            drinking,
            foodPreference,
            pets,
            description
        } = req.body;


        // 1. Check required fields
        if (
            age === undefined ||
            !gender ||
            !occupation ||
            budgetMin === undefined ||
            budgetMax === undefined ||
            !preferredLocation
        ) {
            return res.status(400).json({
                success: false,
                message: "Age, gender, occupation, budget, and preferred location are required."
            });
        }


        // 2. Validate budget
        if (Number(budgetMin) > Number(budgetMax)) {
            return res.status(400).json({
                success: false,
                message: "Minimum budget cannot be greater than maximum budget."
            });
        }


        // 3. Check existing profile
        const existingProfile = await RoommateProfile.findOne({
            user: req.user._id
        });

        if (existingProfile) {
            return res.status(409).json({
                success: false,
                message: "Roommate profile already exists."
            });
        }


        // 4. Create profile
        const profile = await RoommateProfile.create({
            user: req.user._id,
            age,
            gender,
            occupation,
            budgetMin,
            budgetMax,
            preferredLocation,
            preferredGender,
            smoking,
            drinking,
            foodPreference,
            pets,
            description
        });


        return res.status(201).json({
            success: true,
            message: "Roommate profile created successfully.",
            data: profile
        });


    } catch (error) {

        console.error("Create Roommate Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};



// Get my roommate profile
const getMyRoommateProfile = async (req, res) => {

    try {

        const profile = await RoommateProfile.findOne({
            user: req.user._id
        }).populate(
            "user",
            "fullName email phone profileImage"
        );


        if (!profile) {
            return res.status(404).json({
                success: false,
                message: "Roommate profile not found."
            });
        }


        return res.status(200).json({
            success: true,
            data: profile
        });


    } catch (error) {

        console.error("Get Roommate Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

const updateRoommateProfile = async (req, res) => {

    try {

        const {
            age,
            gender,
            occupation,
            budgetMin,
            budgetMax,
            preferredLocation,
            preferredGender,
            smoking,
            drinking,
            foodPreference,
            pets,
            description
        } = req.body;


        // 1. Find user's profile
        const profile = await RoommateProfile.findOne({
            user: req.user._id
        });

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: "Roommate profile not found."
            });
        }


        // 2. Validate budget if provided
        if (
            budgetMin !== undefined &&
            budgetMax !== undefined &&
            Number(budgetMin) > Number(budgetMax)
        ) {
            return res.status(400).json({
                success: false,
                message: "Minimum budget cannot be greater than maximum budget."
            });
        }


        // 3. Update only provided fields
        if (age !== undefined) profile.age = age;
        if (gender !== undefined) profile.gender = gender;
        if (occupation !== undefined) profile.occupation = occupation;
        if (budgetMin !== undefined) profile.budgetMin = budgetMin;
        if (budgetMax !== undefined) profile.budgetMax = budgetMax;
        if (preferredLocation !== undefined) {
            profile.preferredLocation = preferredLocation;
        }
        if (preferredGender !== undefined) {
            profile.preferredGender = preferredGender;
        }
        if (smoking !== undefined) profile.smoking = smoking;
        if (drinking !== undefined) profile.drinking = drinking;
        if (foodPreference !== undefined) {
            profile.foodPreference = foodPreference;
        }
        if (pets !== undefined) profile.pets = pets;
        if (description !== undefined) profile.description = description;


        // 4. Save updated profile
        await profile.save();


        return res.status(200).json({
            success: true,
            message: "Roommate profile updated successfully.",
            data: profile
        });


    } catch (error) {

        console.error("Update Roommate Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

const getRoommateMatches = async (req, res) => {

    try {

        // 1. Get current user's roommate profile
        const myProfile = await RoommateProfile.findOne({
            user: req.user._id
        });

        if (!myProfile) {
            return res.status(404).json({
                success: false,
                message: "Please create your roommate profile first."
            });
        }

        // 2. Query parameters
        const {
            minScore = 0,
            page = 1,
            limit = 10
        } = req.query;

        const minimumScore = Number(minScore);

        if (
        !Number.isFinite(minimumScore) ||
        minimumScore < 0 ||
        minimumScore > 100
        ){
    return res.status(400).json({
        success: false,
        message: "minScore must be a number between 0 and 100."
    });
}

        const pageNumber = Math.max(Number(page), 1);

        const limitNumber = Math.min(
            Math.max(Number(limit), 1),
            50
        );


        // 3. Get all other profiles
        const profiles = await RoommateProfile.find({
            user: { $ne: req.user._id }
        }).populate(
            "user",
            "fullName email phone profileImage"
        );


        // 4. Calculate compatibility
        const matches = profiles.map(profile => {

            let score = 0;

            // Location - 25%
            if (
                myProfile.preferredLocation.toLowerCase() ===
                profile.preferredLocation.toLowerCase()
            ) {
                score += 25;
            }

            // Budget - 25%
            const budgetOverlap =
                myProfile.budgetMin <= profile.budgetMax &&
                profile.budgetMin <= myProfile.budgetMax;

            if (budgetOverlap) {
                score += 25;
            }

            // Gender preference - 15%
            const genderMatch =
                myProfile.preferredGender === "Any" ||
                myProfile.preferredGender === profile.gender;

            const reverseGenderMatch =
                profile.preferredGender === "Any" ||
                profile.preferredGender === myProfile.gender;

            if (genderMatch && reverseGenderMatch) {
                score += 15;
            }

            // Food preference - 10%
            if (
                myProfile.foodPreference === "Any" ||
                profile.foodPreference === "Any" ||
                myProfile.foodPreference === profile.foodPreference
            ) {
                score += 10;
            }

            // Smoking - 10%
            if (myProfile.smoking === profile.smoking) {
                score += 10;
            }

            // Drinking - 5%
            if (myProfile.drinking === profile.drinking) {
                score += 5;
            }

            // Pets - 5%
            if (myProfile.pets === profile.pets) {
                score += 5;
            }

            // Occupation - 5%
            if (
                myProfile.occupation.toLowerCase() ===
                profile.occupation.toLowerCase()
            ) {
                score += 5;
            }

            return {
                profileId: profile._id,
                user: profile.user,
                age: profile.age,
                gender: profile.gender,
                occupation: profile.occupation,
                budgetMin: profile.budgetMin,
                budgetMax: profile.budgetMax,
                preferredLocation: profile.preferredLocation,
                foodPreference: profile.foodPreference,
                smoking: profile.smoking,
                drinking: profile.drinking,
                pets: profile.pets,
                description: profile.description,
                compatibilityScore: score
            };
        });


        // 5. Apply minimum score filter
        const filteredMatches = matches.filter(
            match => match.compatibilityScore >= minimumScore
        );


        // 6. Sort highest score first
        filteredMatches.sort(
            (a, b) =>
                b.compatibilityScore - a.compatibilityScore
        );


        // 7. Pagination
        const totalMatches = filteredMatches.length;

        const totalPages = Math.ceil(
            totalMatches / limitNumber
        );

        const skip = (pageNumber - 1) * limitNumber;

        const paginatedMatches = filteredMatches.slice(
            skip,
            skip + limitNumber
        );


        return res.status(200).json({
            success: true,
            count: paginatedMatches.length,
            totalMatches,
            currentPage: pageNumber,
            totalPages,
            minScore: minimumScore,
            data: paginatedMatches
        });


    } catch (error) {

        console.error("Get Roommate Matches Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

const deleteRoommateProfile = async (req, res) => {

    try {

        const profile = await RoommateProfile.findOneAndDelete({
            user: req.user._id
        });

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: "Roommate profile not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Roommate profile deleted successfully."
        });

    } catch (error) {

        console.error("Delete Roommate Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


module.exports = {
    createRoommateProfile,
    getMyRoommateProfile,
    updateRoommateProfile,
    getRoommateMatches,
    deleteRoommateProfile
};