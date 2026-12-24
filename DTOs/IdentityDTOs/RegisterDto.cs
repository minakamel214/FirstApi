using System.ComponentModel.DataAnnotations;

namespace TaskManagerApi.DTOs.IdentityDTOs
{
    public class RegisterDto
    {

        [Required(ErrorMessage = "البريد الإلكتروني مطلوب")]
        [EmailAddress(ErrorMessage = "صيغة البريد الإلكتروني غير صحيحة")]
        [MaxLength(256)]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "كلمة المرور مطلوبة")]
        [MinLength(6, ErrorMessage = "كلمة المرور يجب ألا تقل عن 6 أحرف")]
        [DataType(DataType.Password)]
        public string Password { get; set; } = string.Empty;
    }
}
