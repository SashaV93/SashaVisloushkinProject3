export const emailRules = {
    required: "Email is required",
    pattern: { value: /^\s*[^\s@]+@[^\s@]+\.[^\s@]{2,}\s*$/, message: "Email is not valid" }
};

export const passwordRules = {
    required: "Password is required",
    minLength: { value: 4, message: "Password must have at least 4 characters" }
};
