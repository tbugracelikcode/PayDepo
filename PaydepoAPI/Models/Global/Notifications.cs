namespace PaydepoAPI.Models.Global
{
    public class Notifications
    {
        public Guid Id { get; set; }
        public Guid? CurrentAccountCardId { get; set; }
        public Guid? UserId { get; set; }
        public string? MessageText { get; set; }
        public DateTime Date_ { get; set; }
        public bool IsViewed { get; set; }
        public DateTime? IsViewedDate { get; set; }
    }
}
