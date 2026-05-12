// © 2026 ASAPIO GmbH. Licensed under Proprietary License.
/**
 * Focused CDS model for SAP Purchase Order OData v4 API (API_PURCHASEORDER_2).
 * Only fields used for SpendLens KPIs, aggregations, filters and the ALP list.
 * Service path: /sap/opu/odata4/sap/api_purchaseorder_2/srvd_a2x/sap/purchaseorder/0001
 */
@cds.external: true
@path: '/sap/opu/odata4/sap/api_purchaseorder_2/srvd_a2x/sap/purchaseorder/0001'
service API_PURCHASEORDER_2 {

  // ─── PO Header ──────────────────────────────────────────────────────────────
  entity PurchaseOrder {
    key PurchaseOrder               : String(10);
        PurchaseOrderType           : String(4);
        CompanyCode                 : String(4);
        PurchasingOrganization      : String(4);
        PurchasingGroup             : String(3);
        Supplier                    : String(10);
        DocumentCurrency            : String(5);
        PurchasingProcessingStatus  : String(2);   // '' open, 'B' blocked, 'V' complete
        ReleaseIsNotCompleted       : Boolean;
        PurchasingReleaseStrategy   : String(8);
        ReleaseCode                 : String(2);
        PurchaseOrderDate           : Date;
        CreationDate                : Date;
        LastChangeDateTime          : DateTime;
        ValidityStartDate           : Date;
        ValidityEndDate             : Date;
        NetPaymentDays              : Integer;
        CashDiscount1Percent        : Decimal(5,2);
        CashDiscount2Percent        : Decimal(5,2);
        CashDiscount1Days           : Decimal(5,2);
        CashDiscount2Days           : Decimal(5,2);
        DownPaymentAmount           : Decimal(16,3);
        DownPaymentPercentageOfTotAmt : Decimal(5,2);
        CreatedByUser               : String(12);
        PurchasingDocumentOrigin    : String(1);
        InvoicingParty              : String(10);
        // Aggregated compliance statuses (header-level rollup)
        PurgAggrgdSftyDataSheetStatus : String(1);
        PurgAggrgdProdMarketabilitySts : String(1);
        PurgProdCmplncTotDngrsGoodsSts : String(1);

        // Navigation
        to_Item                     : Composition of many PurchaseOrderItem
                                        on to_Item.PurchaseOrder = PurchaseOrder;
        _SupplierAddress            : Association to SupplierAddress
                                        on _SupplierAddress.BusinessPartner = Supplier;
  }

  // ─── Supplier Address (navigation target of _SupplierAddress) ───────────────
  entity SupplierAddress {
    key BusinessPartner   : String(10);
    key AddressID         : String(10);
        OrganizationName1 : String(40);
        OrganizationName2 : String(40);
        StreetName        : String(60);
        HouseNumber       : String(10);
        PostalCode        : String(10);
        CityName          : String(40);
        Region            : String(3);
        Country           : String(3);
        PhoneNumber       : String(30);
        FaxNumber         : String(30);
        EmailAddress      : String(241);
  }

  // ─── PO Item ────────────────────────────────────────────────────────────────
  entity PurchaseOrderItem {
    key PurchaseOrder               : String(10);
    key PurchaseOrderItem           : String(5);
        Plant                       : String(4);
        StorageLocation             : String(4);
        PurchaseOrderItemText       : String(40);
        MaterialGroup               : String(9);
        Material                    : String(40);
        Supplier                    : String(10);
        // Quantities
        OrderQuantity               : Decimal(13,3);
        BaseUnit                    : String(3);
        // Amounts
        NetPriceAmount              : Decimal(16,5);
        NetAmount                   : Decimal(16,3);
        GrossAmount                 : Decimal(16,3);
        EffectiveAmount             : Decimal(16,3);
        OverallLimitAmount          : Decimal(16,3);
        ExpectedOverallLimitAmount  : Decimal(16,3);
        DocumentCurrency            : String(5);
        // Org
        CompanyCode                 : String(4);
        ProfitCenter                : String(10);
        AccountAssignmentCategory   : String(1);
        PurchaseOrderType           : String(4);
        // GR / Invoice control
        GoodsReceiptIsExpected      : Boolean;
        GoodsReceiptIsNonValuated   : Boolean;
        InvoiceIsExpected           : Boolean;
        IsFinallyInvoiced           : Boolean;
        IsCompletelyDelivered       : Boolean;
        // Delivery
        PlannedDeliveryDurationInDays : Decimal(3,0);
        GoodsReceiptLatestCreationDate : Date;
        // Control flags
        IsReturnsItem               : Boolean;
        IsOrderAcknRqd              : Boolean;
        IsStatisticalItem           : Boolean;
        // Compliance
        PurgSafetyDataSheetStatus   : String(1);
        PurgProductMarketabilityStatus : String(1);
        PurgProdCmplncDngrsGoodsStatus : String(1);
        PurgProdCmplncSupplierStatus : String(1);

        // Navigation
        to_AccountAssignment        : Composition of many PurchaseOrderAccountAssignment
                                        on  to_AccountAssignment.PurchaseOrder     = PurchaseOrder
                                        and to_AccountAssignment.PurchaseOrderItem = PurchaseOrderItem;
        to_Header                   : Association to PurchaseOrder
                                        on to_Header.PurchaseOrder = PurchaseOrder;
  }

  // ─── Account Assignment ─────────────────────────────────────────────────────
  entity PurchaseOrderAccountAssignment {
    key PurchaseOrder               : String(10);
    key PurchaseOrderItem           : String(5);
    key AccountAssignmentNumber     : String(2);
        CostCenter                  : String(10);
        GLAccount                   : String(10);
        ProfitCenter                : String(10);
        WBSElement                  : String(24);
        OrderID                     : String(12);
        Quantity                    : Decimal(13,3);
        ItemNoAccountAssignment     : String(10);
  }
}
