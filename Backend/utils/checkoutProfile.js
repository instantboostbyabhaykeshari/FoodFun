const buildCheckoutDetails = ({ customerName, phone, shippingAddress }) => ({
  customerName,
  phone,
  shippingAddress: {
    street: shippingAddress?.street || "",
    city: shippingAddress?.city || "",
    state: shippingAddress?.state || "",
    zipCode: shippingAddress?.zipCode || "",
    country: shippingAddress?.country || "India",
  },
});

const saveCheckoutDetails = async (user, checkoutData) => {
  if (!user) return null;

  user.userName = checkoutData.customerName || user.userName;
  user.userPhoneNumber = checkoutData.phone || user.userPhoneNumber;
  user.checkoutDetails = buildCheckoutDetails({
    customerName: checkoutData.customerName || user.userName,
    phone: checkoutData.phone || user.userPhoneNumber,
    shippingAddress: checkoutData.shippingAddress,
  });

  await user.save();
  return user.checkoutDetails;
};

const buildUserResponse = (user) => ({
  email: user.userEmail,
  phoneNumber: user.userPhoneNumber,
  name: user.userName,
  role: user.role,
  checkoutDetails: user.checkoutDetails || null,
});

module.exports = {
  buildUserResponse,
  saveCheckoutDetails,
};
