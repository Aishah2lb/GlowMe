namespace GlowMe.ViewModels.Concerns;

public static class GlowRules
{
    public static class PasswordMessages
    {
        public const string Weak = "Weak password — add a capital letter and make it at least 8 characters.";

        public const string Repeated = "Do not repeat the same character three times in a row.";

        public const string Mismatch = "The two passwords do not match.";
    }

    public const string EmailTaken = "This email already has a GlowMe account. Log in instead.";

    public const string PhoneTaken = "This mobile number already has a GlowMe account.";

    public const int PasswordMin = 8;
    public const int PasswordMax = 32;
}