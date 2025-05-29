namespace PaydepoAPI.Models.FinanceManagementModule
{
    public class Users
    {
        public Guid Id { get; set; }
        public string? Name { get; set; }
        public string? SurName { get; set; }
        public string? District { get; set; }
        public string? City { get; set; }
        public string? Country { get; set; }
        public string? PostCode { get; set; }
        public string? Tel1 { get; set; }
        public string? GSM { get; set; }
        public string? EMail { get; set; }
        public string? IDNumber { get; set; }
        public string? UserPassword { get; set; }
        public string? UserName { get; set; }
        public Guid? LocalWarehouseId { get; set; }
    }
}
