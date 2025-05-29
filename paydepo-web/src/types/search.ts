export type SearchResult = {
    id: string;
    type: 'category' | 'group' | 'subgroup' | 'product';
    name: string;
    breadcrumb: string;
    code?: string;
    imagePath_?: string;
    sellerPrice: number;
  };
  