namespace PaydepoAPI.Models.StockManagementModule
{
    public class SubProductGroups
    {
        public Guid Id { get; set; }
        public required string Code { get; set; }
        public string? Name { get; set; }
        public string? GroupAbbreviation { get; set; }
        public Guid ProductGroupId { get; set; }
    }
}
