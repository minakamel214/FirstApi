using TaskManagerApi.Data;
using TaskManagerApi.DTOs.TaskServiceDTOs;
using TaskManagerApi.Models;

namespace TaskManagerApi.Services
{
    public class TaskService : ITaskService
    {
        private readonly ApplicationDbContext _context;
        public TaskService(ApplicationDbContext context)
        {
            _context = context;
        }

        public List<TaskItemDto> GetAll(string userId)
        {
            return _context.Tasks
                .Where(t => t.UserId == userId)
                .ToList()
                .Select(MapToDto)
                .ToList();
        }

        public TaskItemDto? GetById(int id, string userId)
        {
            var task = _context.Tasks.FirstOrDefault(t => t.Id == id && t.UserId == userId);
            if (task is null) return null;
            return MapToDto(task);
        }

        public TaskItemDto Create(CreateTaskDto input, string userId)
        {
            var task = new TaskItem
            {
                Title = input.Title,
                Description = input.Description,
                Priority = input.Priority,
                DueDate = input.DueDate,
                UserId = userId
            };
            _context.Tasks.Add(task);
            _context.SaveChanges();
            return MapToDto(task);
        }

        public bool Update(int id, UpdateTaskDto input, string userId)
        {
            var task = _context.Tasks.FirstOrDefault(t => t.Id == id && t.UserId == userId);
            if (task is null) return false;

            task.Title = input.Title;
            task.Description = input.Description;
            task.Status = input.Status;
            task.Priority = input.Priority;
            task.DueDate = input.DueDate;

            _context.SaveChanges();
            return true;
        }

        public bool Delete(int id, string userId)
        {
            var task = _context.Tasks.FirstOrDefault(t => t.Id == id && t.UserId == userId);
            if (task is null) return false;
            _context.Tasks.Remove(task);
            _context.SaveChanges();
            return true;
        }

        private TaskItemDto MapToDto(TaskItem task)
        {
            return new TaskItemDto
            {
                Id = task.Id,
                Title = task.Title,
                Description = task.Description,
                Status = task.Status,
                Priority = task.Priority,
                DueDate = task.DueDate,
                CreatedAt = task.CreatedAt
            };
        }


    }
}
