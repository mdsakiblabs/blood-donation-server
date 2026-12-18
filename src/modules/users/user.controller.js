const getMyProfile = async (req, res, next) => {
  try {
    const {
      _id,
      name,
      email,
      image,
      role,
      status,
      bloodGroup,
      district,
      upazila,
      createdAt,
    } = req.currentUser;

    res.status(200).json({
      success: true,
      message: "Profile retrieved successfully",
      data: {
        _id,
        name,
        email,
        image,
        role,
        status,
        bloodGroup,
        district,
        upazila,
        createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

export { getMyProfile };
