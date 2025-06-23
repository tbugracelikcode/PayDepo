
export interface Currency {
    id: string;
    code: string;
    name?: string;
    currencySymbol: string;
    isLocalCurrency: boolean;
    description_?: string;
  }
  
  export interface CurrentAccountCard {
    id: string;
    code: string;
    name?: string;
    description_?: string;
    shortName?: string;
    district?: string;
    city?: string;
    country?: string;
    postCode?: string;
    tel1?: string;
    gsm?: string;
    responsible?: string;
    eMail?: string;
    web_?: string;
    idNumber?: string;
    taxAdministration?: string;
    taxNumber?: string;
    userPassword?: string;
    userName?: string;
    currencyId: string;
    localWarehouseId: string;
    isSalesPurchasePermitted: boolean;
    category_: number;
  }

  export interface User {
    id: string;
    name?: string;
    surName?: string;
    district?: string;
    city?: string;
    country?: string;
    postCode?: string;
    tel1?: string;
    gsm?: string;
    eMail?: string;
    idNumber?: string;
    userPassword?: string;
    userName?: string;
    localWarehouseId: string;
  }
  
  export interface Brand {
    id: string;
    code: string;
    name?: string;
    description_?: string;
  }
  
  export interface ProductCategory {
    id: string;
    code: string;
    name?: string;
    description_?: string;
  }
  
  export interface ProductGroup {
    id: string;
    code: string;
    name?: string;
    productCategoryId: string;
    description_?: string;
  }
  export interface Address {
  id: string;
  userId: string | null;
  currentAccountCardId: string | null;
  name: string;
  address_: string;
  street: string;
  district: string;
  buildingNo: string;
}

export interface OrderHistory {
  id: string;
  code: string;
  productId: string;
  userId?: string | null;
  currentAccountCardId?: string | null;
  addressId: string;
  orderDate: string; 
  quantity: number;
}

  
  export interface SubProductGroup {
    id: string;
    code: string;
    name?: string;
    groupAbbreviation?: string;
    productGroupId: string;
  }

  export interface SellersProduct {
    id: string;
    productId: string;
    currentAccountCardId: string;
    sellingQuantity: number;
  }

  export interface Notification {
    id: string;
    currentAccountCardId?: string;
    userId?: string;
    messageText?: string;
    date_: string; 
    isViewed: boolean;
    isViewedDate?: string; 
  }
  
  export interface Product {
    id: string;
    code: string;
    name?: string;
    imagePath_?: string;
    bottomLimitPrice: number;
    sellerPrice: number;
    topLimitPrice: number;
    productCategoryId: string;
    productGroupId: string;
    subProductGroupId: string;
    brandId: string;
    productModel?: string;
    description_?: string;
    stock?: number;
    productCategoryName?: string;
    productGroupName?: string;
    subProductGroupName?: string;
  }
  
  
  export interface Warehouse {
    id: string;
    code: string;
    name?: string;
    isPrivate: boolean;
    description_?: string;
  }
  
  export interface WarehouseLimit {
    id: string;
    productId: string;
    warehouseId: string;
    maxQuantity: number;
  }
  
  export interface GrandTotalStockMovement {
    id: string;
    productId: string;
    warehouseId: string;
    productGroupId: string;
    productCategoryId: string;
    warehouseLimitId: string;
    quantity: number;
    warehouse?: Warehouse;
  }
  
  export interface ByDateStockMovement {
    id: string;
    productId: string;
    warehouseId: string;
    productGroupId: string;
    productCategoryId: string;
    warehouseLimitId: string;
    quantity: number;
    productEntryQuantity: number;
    productDispatchQuantity: number;
    date_: string; 
    month_: number;
    year_: number;
  }
  