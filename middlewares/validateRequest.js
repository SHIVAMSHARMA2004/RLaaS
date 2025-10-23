export const validateQuotaRequest = (req, res, next) => {
  const { user, resource } = req?.body || {};

  if (!user || !resource) {
    return res.status(400).json({
      error: "user and resource are required",
    });
  }

  next();
};
