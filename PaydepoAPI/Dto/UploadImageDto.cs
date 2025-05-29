using Microsoft.AspNetCore.Http;

namespace PaydepoAPI.Dto
{
    public class UploadImageDto
    {
        public IFormFile File { get; set; }
    }
}
