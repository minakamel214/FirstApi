using TaskManagerApi.DTOs.TaskServiceDTOs;
namespace TaskManagerApi.Services
{
    public interface ITaskService
    {
        List<TaskItemDto> GetAll(string userId);
        TaskItemDto? GetById(int id, string userId);
        TaskItemDto Create(CreateTaskDto input, string userId);
        bool Update(int id, UpdateTaskDto input, string userId);
        bool Delete(int id, string userId);
    }
}
