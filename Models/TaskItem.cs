using System.ComponentModel.DataAnnotations;

namespace TaskManagerApi.Models
{
    public enum TaskItemStatus
    {
        Pending,
        InProgress,
        Completed
    }

    public enum TaskItemPriority
    {
        Low,
        Medium,
        High
    }
    public class TaskItem
    {

        
        public int Id { get; set; }

        [Required(ErrorMessage = "Title is required.")]
        [StringLength(200, ErrorMessage = "Title cannot exceed 200 characters.")]
        [Display(Name = "Task Title")]
        public string Title { get; set; } = string.Empty;

        [StringLength(2000, ErrorMessage = "Description cannot exceed 2000 characters.")]
        [DataType(DataType.MultilineText)]
        public string? Description { get; set; }

        [Required]
        [Display(Name = "Task Status")]
        public TaskItemStatus Status { get; set; } = TaskItemStatus.Pending;

        [Required]
        [Display(Name = "Task Priority")]
        public TaskItemPriority Priority { get; set; } = TaskItemPriority.Medium;

        [Display(Name = "Due Date")]
        [DataType(DataType.Date)]
        public DateTime? DueDate { get; set; }

        [Display(Name = "Created At")]
        [DataType(DataType.DateTime)]
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public string UserId { get; set; } = string.Empty;

    }

}
