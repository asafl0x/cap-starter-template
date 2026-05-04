/* checksum : 04150e9088b75555017d4d53c99fae72 */
namespace Purchase;

@Capabilities.BatchSupported : false
@Capabilities.KeyAsSegmentSupported : true
@Core.Description : 'Purchase Order'
@Core.SchemaVersion : '1.2.1'
@Core.LongDescription : 'This service enables you to create purchase orders through an API call from a source system outside SAP S/4HANA. Furthermore, the service enables you to read, update or delete existing purchase orders from the SAP S/4HANA system. The service is based on the OData protocol.'
service Order {
  @Common.Label : 'Process Next Plants for Purchase Order Item Returns API View'
  @Core.Description : 'Get entities from POItemReturnNextPlant'
  @openapi.path : '/POItemReturnNextPlant'
  function POItemReturnNextPlant(
    @description : 'Show only the first n items, see [Paging - Top](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptiontop)'
    @openapi.in : 'query'
    @openapi.name : '$top'
    _top : Integer,
    @description : 'Skip the first n items, see [Paging - Skip](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionskip)'
    @openapi.in : 'query'
    @openapi.name : '$skip'
    _skip : Integer,
    @description : 'Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)'
    @openapi.in : 'query'
    @openapi.name : '$filter'
    _filter : String,
    @description : 'Include count of items, see [Count](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptioncount)'
    @openapi.in : 'query'
    @openapi.name : '$count'
    _count : Boolean,
    @description : 'Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)'
    @openapi.in : 'query'
    @openapi.name : '$orderby'
    _orderby : many anonymous.type0,
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type1,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type2
  ) returns
    @title : 'Collection of ProcNxtPlantsForPurOrdItmRets_Type'
    {
      @openapi.name : '@odata.count'
      _odata_count : Order_types.count;
      value : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_ProcNxtPlantsForPurOrdItmRets_Type;
    };

  @Common.Label : 'Process Next Plants for Purchase Order Item Returns API View'
  @Core.Description : 'Get entity from POItemReturnNextPlant by key'
  @openapi.path : '/POItemReturnNextPlant/{PurchaseOrder}/{PurchaseOrderItem}/{NumberOfNextPlants}'
  function POItemReturnNextPlant___(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Counter'
    @openapi.in : 'path'
    NumberOfNextPlants : String(2),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type3,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type4
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_ProcNxtPlantsForPurOrdItmRets_Type;

  @Common.Label : 'Process Next Plants for Purchase Order Item Returns API View'
  @Core.Description : 'Update entity in POItemReturnNextPlant'
  @openapi.method : 'PATCH'
  @openapi.path : '/POItemReturnNextPlant/{PurchaseOrder}/{PurchaseOrderItem}/{NumberOfNextPlants}'
  action POItemReturnNextPlant____patch(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Counter'
    @openapi.in : 'path'
    NumberOfNextPlants : String(2),
    @openapi.in : 'body'
    body : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_ProcNxtPlantsForPurOrdItmRets_Type_update
  );

  @Common.Label : 'Process Next Plants for Purchase Order Item Returns API View'
  @Core.Description : 'Delete entity from POItemReturnNextPlant'
  @openapi.method : 'DELETE'
  @openapi.path : '/POItemReturnNextPlant/{PurchaseOrder}/{PurchaseOrderItem}/{NumberOfNextPlants}'
  action POItemReturnNextPlant____delete(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Counter'
    @openapi.in : 'path'
    NumberOfNextPlants : String(2)
  );

  @Common.Label : 'Process Next Plants for Purchase Order Item Returns API View'
  @Core.Description : 'Get related _PurchaseOrder'
  @openapi.path : '/POItemReturnNextPlant/{PurchaseOrder}/{PurchaseOrderItem}/{NumberOfNextPlants}/_PurchaseOrder'
  function POItemReturnNextPlant_____PurchaseOrder(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Counter'
    @openapi.in : 'path'
    NumberOfNextPlants : String(2),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type5,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type6
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;

  @Common.Label : 'Process Next Plants for Purchase Order Item Returns API View'
  @Core.Description : 'Get related _PurchaseOrderItemReturn'
  @openapi.path : '/POItemReturnNextPlant/{PurchaseOrder}/{PurchaseOrderItem}/{NumberOfNextPlants}/_PurchaseOrderItemReturn'
  function POItemReturnNextPlant_____PurchaseOrderItemReturn(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Counter'
    @openapi.in : 'path'
    NumberOfNextPlants : String(2),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type7,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type8
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItemReturn_Type;

  @Common.Label : 'Value Added Service Item'
  @Core.Description : 'Get entities from POItemValueAddedService'
  @openapi.path : '/POItemValueAddedService'
  function POItemValueAddedService(
    @description : 'Show only the first n items, see [Paging - Top](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptiontop)'
    @openapi.in : 'query'
    @openapi.name : '$top'
    _top : Integer,
    @description : 'Skip the first n items, see [Paging - Skip](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionskip)'
    @openapi.in : 'query'
    @openapi.name : '$skip'
    _skip : Integer,
    @description : 'Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)'
    @openapi.in : 'query'
    @openapi.name : '$filter'
    _filter : String,
    @description : 'Include count of items, see [Count](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptioncount)'
    @openapi.in : 'query'
    @openapi.name : '$count'
    _count : Boolean,
    @description : 'Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)'
    @openapi.in : 'query'
    @openapi.name : '$orderby'
    _orderby : many anonymous.type9,
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type10,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type11
  ) returns
    @title : 'Collection of POItemValueAddedService_Type'
    {
      @openapi.name : '@odata.count'
      _odata_count : Order_types.count;
      value : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POItemValueAddedService_Type;
    };

  @Common.Label : 'Value Added Service Item'
  @Core.Description : 'Get entity from POItemValueAddedService by key'
  @openapi.path : '/POItemValueAddedService/{PurchaseOrder}/{PurchaseOrderItem}/{ValueAddedServiceType}/{ValueAddedSubServiceType}'
  function POItemValueAddedService____(
    @description : 'Reference Document Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item of reference document'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'VAS Service Types'
    @openapi.in : 'path'
    ValueAddedServiceType : String(2),
    @description : 'VAS Sub Services'
    @openapi.in : 'path'
    ValueAddedSubServiceType : String(5),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type12,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type13
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POItemValueAddedService_Type;

  @Common.Label : 'Value Added Service Item'
  @Core.Description : 'Update entity in POItemValueAddedService'
  @openapi.method : 'PATCH'
  @openapi.path : '/POItemValueAddedService/{PurchaseOrder}/{PurchaseOrderItem}/{ValueAddedServiceType}/{ValueAddedSubServiceType}'
  action POItemValueAddedService_____patch(
    @description : 'Reference Document Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item of reference document'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'VAS Service Types'
    @openapi.in : 'path'
    ValueAddedServiceType : String(2),
    @description : 'VAS Sub Services'
    @openapi.in : 'path'
    ValueAddedSubServiceType : String(5),
    @openapi.in : 'body'
    body : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POItemValueAddedService_Type_update
  );

  @Common.Label : 'Value Added Service Item'
  @Core.Description : 'Get related _PurchaseOrder'
  @openapi.path : '/POItemValueAddedService/{PurchaseOrder}/{PurchaseOrderItem}/{ValueAddedServiceType}/{ValueAddedSubServiceType}/_PurchaseOrder'
  function POItemValueAddedService______PurchaseOrder(
    @description : 'Reference Document Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item of reference document'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'VAS Service Types'
    @openapi.in : 'path'
    ValueAddedServiceType : String(2),
    @description : 'VAS Sub Services'
    @openapi.in : 'path'
    ValueAddedSubServiceType : String(5),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type14,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type15
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;

  @Common.Label : 'Value Added Service Item'
  @Core.Description : 'Get related _PurchaseOrderItem'
  @openapi.path : '/POItemValueAddedService/{PurchaseOrder}/{PurchaseOrderItem}/{ValueAddedServiceType}/{ValueAddedSubServiceType}/_PurchaseOrderItem'
  function POItemValueAddedService______PurchaseOrderItem(
    @description : 'Reference Document Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item of reference document'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'VAS Service Types'
    @openapi.in : 'path'
    ValueAddedServiceType : String(2),
    @description : 'VAS Sub Services'
    @openapi.in : 'path'
    ValueAddedSubServiceType : String(5),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type16,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type17
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type;

  @Common.Label : 'Subcontracting Components'
  @Core.Description : 'Get entities from POSubcontractingComponent'
  @openapi.path : '/POSubcontractingComponent'
  function POSubcontractingComponent(
    @description : 'Show only the first n items, see [Paging - Top](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptiontop)'
    @openapi.in : 'query'
    @openapi.name : '$top'
    _top : Integer,
    @description : 'Skip the first n items, see [Paging - Skip](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionskip)'
    @openapi.in : 'query'
    @openapi.name : '$skip'
    _skip : Integer,
    @description : 'Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)'
    @openapi.in : 'query'
    @openapi.name : '$filter'
    _filter : String,
    @description : 'Include count of items, see [Count](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptioncount)'
    @openapi.in : 'query'
    @openapi.name : '$count'
    _count : Boolean,
    @description : 'Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)'
    @openapi.in : 'query'
    @openapi.name : '$orderby'
    _orderby : many anonymous.type18,
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type19,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type20
  ) returns
    @title : 'Collection of POSubcontractingComponent_Type'
    {
      @openapi.name : '@odata.count'
      _odata_count : Order_types.count;
      value : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POSubcontractingComponent_Type;
    };

  @Common.Label : 'Subcontracting Components'
  @Core.Description : 'Get entity from POSubcontractingComponent by key'
  @openapi.path : '/POSubcontractingComponent/{PurchaseOrder}/{PurchaseOrderItem}/{ScheduleLine}/{ReservationItem}/{RecordType}'
  function POSubcontractingComponent_____(
    @description : 'Purchasing Document'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Purchasing Document Item'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Delivery Schedule Line Counter'
    @openapi.in : 'path'
    ScheduleLine : String(4),
    @description : 'Reservation Item'
    @openapi.in : 'path'
    ReservationItem : String(4),
    @description : 'Reservation Record Type'
    @openapi.in : 'path'
    RecordType : String(1),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type21,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type22
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POSubcontractingComponent_Type;

  @Common.Label : 'Subcontracting Components'
  @Core.Description : 'Update entity in POSubcontractingComponent'
  @openapi.method : 'PATCH'
  @openapi.path : '/POSubcontractingComponent/{PurchaseOrder}/{PurchaseOrderItem}/{ScheduleLine}/{ReservationItem}/{RecordType}'
  action POSubcontractingComponent______patch(
    @description : 'Purchasing Document'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Purchasing Document Item'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Delivery Schedule Line Counter'
    @openapi.in : 'path'
    ScheduleLine : String(4),
    @description : 'Reservation Item'
    @openapi.in : 'path'
    ReservationItem : String(4),
    @description : 'Reservation Record Type'
    @openapi.in : 'path'
    RecordType : String(1),
    @openapi.in : 'body'
    body : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POSubcontractingComponent_Type_update
  );

  @Common.Label : 'Subcontracting Components'
  @Core.Description : 'Get related _PurchaseOrder'
  @openapi.path : '/POSubcontractingComponent/{PurchaseOrder}/{PurchaseOrderItem}/{ScheduleLine}/{ReservationItem}/{RecordType}/_PurchaseOrder'
  function POSubcontractingComponent_______PurchaseOrder(
    @description : 'Purchasing Document'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Purchasing Document Item'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Delivery Schedule Line Counter'
    @openapi.in : 'path'
    ScheduleLine : String(4),
    @description : 'Reservation Item'
    @openapi.in : 'path'
    ReservationItem : String(4),
    @description : 'Reservation Record Type'
    @openapi.in : 'path'
    RecordType : String(1),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type23,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type24
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;

  @Common.Label : 'Subcontracting Components'
  @Core.Description : 'Get related _PurchaseOrderItem'
  @openapi.path : '/POSubcontractingComponent/{PurchaseOrder}/{PurchaseOrderItem}/{ScheduleLine}/{ReservationItem}/{RecordType}/_PurchaseOrderItem'
  function POSubcontractingComponent_______PurchaseOrderItem(
    @description : 'Purchasing Document'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Purchasing Document Item'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Delivery Schedule Line Counter'
    @openapi.in : 'path'
    ScheduleLine : String(4),
    @description : 'Reservation Item'
    @openapi.in : 'path'
    ReservationItem : String(4),
    @description : 'Reservation Record Type'
    @openapi.in : 'path'
    RecordType : String(1),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type25,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type26
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type;

  @Common.Label : 'Subcontracting Components'
  @Core.Description : 'Get related _ScheduleLine'
  @openapi.path : '/POSubcontractingComponent/{PurchaseOrder}/{PurchaseOrderItem}/{ScheduleLine}/{ReservationItem}/{RecordType}/_ScheduleLine'
  function POSubcontractingComponent_______ScheduleLine(
    @description : 'Purchasing Document'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Purchasing Document Item'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Delivery Schedule Line Counter'
    @openapi.in : 'path'
    ScheduleLine : String(4),
    @description : 'Reservation Item'
    @openapi.in : 'path'
    ReservationItem : String(4),
    @description : 'Reservation Record Type'
    @openapi.in : 'path'
    RecordType : String(1),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type27,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type28
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderScheduleLine_Type;

  @Common.Label : 'Purchase Order'
  @Core.Description : 'Get entities from PurchaseOrder'
  @openapi.path : '/PurchaseOrder'
  function PurchaseOrder(
    @description : 'Show only the first n items, see [Paging - Top](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptiontop)'
    @openapi.in : 'query'
    @openapi.name : '$top'
    _top : Integer,
    @description : 'Skip the first n items, see [Paging - Skip](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionskip)'
    @openapi.in : 'query'
    @openapi.name : '$skip'
    _skip : Integer,
    @description : 'Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)'
    @openapi.in : 'query'
    @openapi.name : '$filter'
    _filter : String,
    @description : 'Include count of items, see [Count](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptioncount)'
    @openapi.in : 'query'
    @openapi.name : '$count'
    _count : Boolean,
    @description : 'Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)'
    @openapi.in : 'query'
    @openapi.name : '$orderby'
    _orderby : many anonymous.type29,
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type30,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type31
  ) returns
    @title : 'Collection of PurchaseOrder_Type'
    {
      @openapi.name : '@odata.count'
      _odata_count : Order_types.count;
      value : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;
    };

  @Common.Label : 'Purchase Order'
  @Core.Description : 'Add new entity to PurchaseOrder'
  @openapi.path : '/PurchaseOrder'
  action PurchaseOrder_post(
    @openapi.in : 'body'
    body : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type_create
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;

  @Common.Label : 'Purchase Order'
  @Core.Description : 'Get entity from PurchaseOrder by key'
  @openapi.path : '/PurchaseOrder/{PurchaseOrder}'
  function PurchaseOrder_(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type32,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type33
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;

  @Common.Label : 'Purchase Order'
  @Core.Description : 'Update entity in PurchaseOrder'
  @openapi.method : 'PATCH'
  @openapi.path : '/PurchaseOrder/{PurchaseOrder}'
  action PurchaseOrder__patch(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @openapi.in : 'body'
    body : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type_update
  );

  @Common.Label : 'Purchase Order'
  @Core.Description : 'Delete entity from PurchaseOrder'
  @openapi.method : 'DELETE'
  @openapi.path : '/PurchaseOrder/{PurchaseOrder}'
  action PurchaseOrder__delete(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10)
  );

  @Common.Label : 'Purchase Order'
  @Core.Description : 'Invoke function GetOutputBinaryData'
  @openapi.path : '/PurchaseOrder/{PurchaseOrder}/SAP__self.GetOutputBinaryData()'
  function PurchaseOrder__SAP__self_GetOutputBinaryData__(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10)
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_D_PurOrdGetOutputBinaryDataR;

  @Common.Label : 'Purchase Order'
  @Core.Description : 'Get entities from related _PurchaseOrderItem'
  @openapi.path : '/PurchaseOrder/{PurchaseOrder}/_PurchaseOrderItem'
  function PurchaseOrder___PurchaseOrderItem(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Show only the first n items, see [Paging - Top](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptiontop)'
    @openapi.in : 'query'
    @openapi.name : '$top'
    _top : Integer,
    @description : 'Skip the first n items, see [Paging - Skip](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionskip)'
    @openapi.in : 'query'
    @openapi.name : '$skip'
    _skip : Integer,
    @description : 'Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)'
    @openapi.in : 'query'
    @openapi.name : '$filter'
    _filter : String,
    @description : 'Include count of items, see [Count](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptioncount)'
    @openapi.in : 'query'
    @openapi.name : '$count'
    _count : Boolean,
    @description : 'Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)'
    @openapi.in : 'query'
    @openapi.name : '$orderby'
    _orderby : many anonymous.type34,
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type35,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type36
  ) returns
    @title : 'Collection of PurchaseOrderItem_Type'
    {
      @openapi.name : '@odata.count'
      _odata_count : Order_types.count;
      value : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type;
    };

  @Common.Label : 'Purchase Order'
  @Core.Description : 'Add new entity to related _PurchaseOrderItem'
  @openapi.path : '/PurchaseOrder/{PurchaseOrder}/_PurchaseOrderItem'
  action PurchaseOrder___PurchaseOrderItem_post(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @openapi.in : 'body'
    body : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type_create
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type;

  @Common.Label : 'Purchase Order'
  @Core.Description : 'Get entities from related _PurchaseOrderNote'
  @openapi.path : '/PurchaseOrder/{PurchaseOrder}/_PurchaseOrderNote'
  function PurchaseOrder___PurchaseOrderNote(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Show only the first n items, see [Paging - Top](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptiontop)'
    @openapi.in : 'query'
    @openapi.name : '$top'
    _top : Integer,
    @description : 'Skip the first n items, see [Paging - Skip](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionskip)'
    @openapi.in : 'query'
    @openapi.name : '$skip'
    _skip : Integer,
    @description : 'Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)'
    @openapi.in : 'query'
    @openapi.name : '$filter'
    _filter : String,
    @description : 'Include count of items, see [Count](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptioncount)'
    @openapi.in : 'query'
    @openapi.name : '$count'
    _count : Boolean,
    @description : 'Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)'
    @openapi.in : 'query'
    @openapi.name : '$orderby'
    _orderby : many anonymous.type37,
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type38,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type39
  ) returns
    @title : 'Collection of PurchaseOrderNote_Type'
    {
      @openapi.name : '@odata.count'
      _odata_count : Order_types.count;
      value : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderNote_Type;
    };

  @Common.Label : 'Purchase Order'
  @Core.Description : 'Add new entity to related _PurchaseOrderNote'
  @openapi.path : '/PurchaseOrder/{PurchaseOrder}/_PurchaseOrderNote'
  action PurchaseOrder___PurchaseOrderNote_post(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @openapi.in : 'body'
    body : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderNote_Type_create
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderNote_Type;

  @Common.Label : 'Account Assignment'
  @Core.Description : 'Get entities from PurchaseOrderAccountAssignment'
  @openapi.path : '/PurchaseOrderAccountAssignment'
  function PurchaseOrderAccountAssignment(
    @description : 'Show only the first n items, see [Paging - Top](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptiontop)'
    @openapi.in : 'query'
    @openapi.name : '$top'
    _top : Integer,
    @description : 'Skip the first n items, see [Paging - Skip](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionskip)'
    @openapi.in : 'query'
    @openapi.name : '$skip'
    _skip : Integer,
    @description : 'Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)'
    @openapi.in : 'query'
    @openapi.name : '$filter'
    _filter : String,
    @description : 'Include count of items, see [Count](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptioncount)'
    @openapi.in : 'query'
    @openapi.name : '$count'
    _count : Boolean,
    @description : 'Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)'
    @openapi.in : 'query'
    @openapi.name : '$orderby'
    _orderby : many anonymous.type40,
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type41,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type42
  ) returns
    @title : 'Collection of PurchaseOrderAccountAssignment_Type'
    {
      @openapi.name : '@odata.count'
      _odata_count : Order_types.count;
      value : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderAccountAssignment_Type;
    };

  @Common.Label : 'Account Assignment'
  @Core.Description : 'Get entity from PurchaseOrderAccountAssignment by key'
  @openapi.path : '/PurchaseOrderAccountAssignment/{PurchaseOrder}/{PurchaseOrderItem}/{AccountAssignmentNumber}'
  function PurchaseOrderAccountAssignment___(
    @description : 'Purchasing Document Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchasing Document'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Sequential Number of Account Assignment'
    @openapi.in : 'path'
    AccountAssignmentNumber : String(2),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type43,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type44
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderAccountAssignment_Type;

  @Common.Label : 'Account Assignment'
  @Core.Description : 'Update entity in PurchaseOrderAccountAssignment'
  @openapi.method : 'PATCH'
  @openapi.path : '/PurchaseOrderAccountAssignment/{PurchaseOrder}/{PurchaseOrderItem}/{AccountAssignmentNumber}'
  action PurchaseOrderAccountAssignment____patch(
    @description : 'Purchasing Document Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchasing Document'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Sequential Number of Account Assignment'
    @openapi.in : 'path'
    AccountAssignmentNumber : String(2),
    @openapi.in : 'body'
    body : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderAccountAssignment_Type_update
  );

  @Common.Label : 'Account Assignment'
  @Core.Description : 'Get related _PurchaseOrder'
  @openapi.path : '/PurchaseOrderAccountAssignment/{PurchaseOrder}/{PurchaseOrderItem}/{AccountAssignmentNumber}/_PurchaseOrder'
  function PurchaseOrderAccountAssignment_____PurchaseOrder(
    @description : 'Purchasing Document Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchasing Document'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Sequential Number of Account Assignment'
    @openapi.in : 'path'
    AccountAssignmentNumber : String(2),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type45,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type46
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;

  @Common.Label : 'Account Assignment'
  @Core.Description : 'Get related _PurchaseOrderItem'
  @openapi.path : '/PurchaseOrderAccountAssignment/{PurchaseOrder}/{PurchaseOrderItem}/{AccountAssignmentNumber}/_PurchaseOrderItem'
  function PurchaseOrderAccountAssignment_____PurchaseOrderItem(
    @description : 'Purchasing Document Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchasing Document'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Sequential Number of Account Assignment'
    @openapi.in : 'path'
    AccountAssignmentNumber : String(2),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type47,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type48
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type;

  @Common.Label : 'Invoicing Plan'
  @Core.Description : 'Get entities from PurchaseOrderInvoicingPlan'
  @openapi.path : '/PurchaseOrderInvoicingPlan'
  function PurchaseOrderInvoicingPlan(
    @description : 'Show only the first n items, see [Paging - Top](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptiontop)'
    @openapi.in : 'query'
    @openapi.name : '$top'
    _top : Integer,
    @description : 'Skip the first n items, see [Paging - Skip](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionskip)'
    @openapi.in : 'query'
    @openapi.name : '$skip'
    _skip : Integer,
    @description : 'Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)'
    @openapi.in : 'query'
    @openapi.name : '$filter'
    _filter : String,
    @description : 'Include count of items, see [Count](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptioncount)'
    @openapi.in : 'query'
    @openapi.name : '$count'
    _count : Boolean,
    @description : 'Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)'
    @openapi.in : 'query'
    @openapi.name : '$orderby'
    _orderby : many anonymous.type49,
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type50,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type51
  ) returns
    @title : 'Collection of PurchaseOrderInvoicingPlan_Type'
    {
      @openapi.name : '@odata.count'
      _odata_count : Order_types.count;
      value : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderInvoicingPlan_Type;
    };

  @Common.Label : 'Invoicing Plan'
  @Core.Description : 'Get entity from PurchaseOrderInvoicingPlan by key'
  @openapi.path : '/PurchaseOrderInvoicingPlan/{PurchaseOrder}/{PurchaseOrderItem}/{InvoicingPlan}'
  function PurchaseOrderInvoicingPlan___(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Billing/Invoicing Plan Number'
    @openapi.in : 'path'
    InvoicingPlan : String(10),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type52,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type53
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderInvoicingPlan_Type;

  @Common.Label : 'Invoicing Plan'
  @Core.Description : 'Update entity in PurchaseOrderInvoicingPlan'
  @openapi.method : 'PATCH'
  @openapi.path : '/PurchaseOrderInvoicingPlan/{PurchaseOrder}/{PurchaseOrderItem}/{InvoicingPlan}'
  action PurchaseOrderInvoicingPlan____patch(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Billing/Invoicing Plan Number'
    @openapi.in : 'path'
    InvoicingPlan : String(10),
    @openapi.in : 'body'
    body : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderInvoicingPlan_Type_update
  );

  @Common.Label : 'Invoicing Plan'
  @Core.Description : 'Get entities from related _POInvoicingPlanItem'
  @openapi.path : '/PurchaseOrderInvoicingPlan/{PurchaseOrder}/{PurchaseOrderItem}/{InvoicingPlan}/_POInvoicingPlanItem'
  function PurchaseOrderInvoicingPlan_____POInvoicingPlanItem(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Billing/Invoicing Plan Number'
    @openapi.in : 'path'
    InvoicingPlan : String(10),
    @description : 'Show only the first n items, see [Paging - Top](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptiontop)'
    @openapi.in : 'query'
    @openapi.name : '$top'
    _top : Integer,
    @description : 'Skip the first n items, see [Paging - Skip](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionskip)'
    @openapi.in : 'query'
    @openapi.name : '$skip'
    _skip : Integer,
    @description : 'Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)'
    @openapi.in : 'query'
    @openapi.name : '$filter'
    _filter : String,
    @description : 'Include count of items, see [Count](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptioncount)'
    @openapi.in : 'query'
    @openapi.name : '$count'
    _count : Boolean,
    @description : 'Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)'
    @openapi.in : 'query'
    @openapi.name : '$orderby'
    _orderby : many anonymous.type54,
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type55,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type56
  ) returns
    @title : 'Collection of POInvoicingPlanItem_Type'
    {
      @openapi.name : '@odata.count'
      _odata_count : Order_types.count;
      value : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POInvoicingPlanItem_Type;
    };

  @Common.Label : 'Invoicing Plan'
  @Core.Description : 'Add new entity to related _POInvoicingPlanItem'
  @openapi.path : '/PurchaseOrderInvoicingPlan/{PurchaseOrder}/{PurchaseOrderItem}/{InvoicingPlan}/_POInvoicingPlanItem'
  action PurchaseOrderInvoicingPlan_____POInvoicingPlanItem_post(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Billing/Invoicing Plan Number'
    @openapi.in : 'path'
    InvoicingPlan : String(10),
    @openapi.in : 'body'
    body : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POInvoicingPlanItem_Type_create
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POInvoicingPlanItem_Type;

  @Common.Label : 'Invoicing Plan'
  @Core.Description : 'Get related _PurchaseOrder'
  @openapi.path : '/PurchaseOrderInvoicingPlan/{PurchaseOrder}/{PurchaseOrderItem}/{InvoicingPlan}/_PurchaseOrder'
  function PurchaseOrderInvoicingPlan_____PurchaseOrder(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Billing/Invoicing Plan Number'
    @openapi.in : 'path'
    InvoicingPlan : String(10),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type57,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type58
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;

  @Common.Label : 'Invoicing Plan'
  @Core.Description : 'Get related _PurchaseOrderItem'
  @openapi.path : '/PurchaseOrderInvoicingPlan/{PurchaseOrder}/{PurchaseOrderItem}/{InvoicingPlan}/_PurchaseOrderItem'
  function PurchaseOrderInvoicingPlan_____PurchaseOrderItem(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Billing/Invoicing Plan Number'
    @openapi.in : 'path'
    InvoicingPlan : String(10),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type59,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type60
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type;

  @Common.Label : 'Invoicing Plan Item'
  @Core.Description : 'Get entities from PurchaseOrderInvoicingPlanItem'
  @openapi.path : '/PurchaseOrderInvoicingPlanItem'
  function PurchaseOrderInvoicingPlanItem(
    @description : 'Show only the first n items, see [Paging - Top](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptiontop)'
    @openapi.in : 'query'
    @openapi.name : '$top'
    _top : Integer,
    @description : 'Skip the first n items, see [Paging - Skip](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionskip)'
    @openapi.in : 'query'
    @openapi.name : '$skip'
    _skip : Integer,
    @description : 'Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)'
    @openapi.in : 'query'
    @openapi.name : '$filter'
    _filter : String,
    @description : 'Include count of items, see [Count](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptioncount)'
    @openapi.in : 'query'
    @openapi.name : '$count'
    _count : Boolean,
    @description : 'Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)'
    @openapi.in : 'query'
    @openapi.name : '$orderby'
    _orderby : many anonymous.type61,
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type62,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type63
  ) returns
    @title : 'Collection of POInvoicingPlanItem_Type'
    {
      @openapi.name : '@odata.count'
      _odata_count : Order_types.count;
      value : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POInvoicingPlanItem_Type;
    };

  @Common.Label : 'Invoicing Plan Item'
  @Core.Description : 'Get entity from PurchaseOrderInvoicingPlanItem by key'
  @openapi.path : '/PurchaseOrderInvoicingPlanItem/{PurchaseOrder}/{PurchaseOrderItem}/{InvoicingPlanItem}/{InvoicingPlan}'
  function PurchaseOrderInvoicingPlanItem____(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Item for billing plan/invoice plan/payment cards'
    @openapi.in : 'path'
    InvoicingPlanItem : String(6),
    @description : 'Billing/Invoicing Plan Number'
    @openapi.in : 'path'
    InvoicingPlan : String(10),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type64,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type65
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POInvoicingPlanItem_Type;

  @Common.Label : 'Invoicing Plan Item'
  @Core.Description : 'Update entity in PurchaseOrderInvoicingPlanItem'
  @openapi.method : 'PATCH'
  @openapi.path : '/PurchaseOrderInvoicingPlanItem/{PurchaseOrder}/{PurchaseOrderItem}/{InvoicingPlanItem}/{InvoicingPlan}'
  action PurchaseOrderInvoicingPlanItem_____patch(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Item for billing plan/invoice plan/payment cards'
    @openapi.in : 'path'
    InvoicingPlanItem : String(6),
    @description : 'Billing/Invoicing Plan Number'
    @openapi.in : 'path'
    InvoicingPlan : String(10),
    @openapi.in : 'body'
    body : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POInvoicingPlanItem_Type_update
  );

  @Common.Label : 'Invoicing Plan Item'
  @Core.Description : 'Get related _PurchaseOrder'
  @openapi.path : '/PurchaseOrderInvoicingPlanItem/{PurchaseOrder}/{PurchaseOrderItem}/{InvoicingPlanItem}/{InvoicingPlan}/_PurchaseOrder'
  function PurchaseOrderInvoicingPlanItem______PurchaseOrder(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Item for billing plan/invoice plan/payment cards'
    @openapi.in : 'path'
    InvoicingPlanItem : String(6),
    @description : 'Billing/Invoicing Plan Number'
    @openapi.in : 'path'
    InvoicingPlan : String(10),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type66,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type67
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;

  @Common.Label : 'Invoicing Plan Item'
  @Core.Description : 'Get related _PurchaseOrderInvoicingPlan'
  @openapi.path : '/PurchaseOrderInvoicingPlanItem/{PurchaseOrder}/{PurchaseOrderItem}/{InvoicingPlanItem}/{InvoicingPlan}/_PurchaseOrderInvoicingPlan'
  function PurchaseOrderInvoicingPlanItem______PurchaseOrderInvoicingPlan(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Item for billing plan/invoice plan/payment cards'
    @openapi.in : 'path'
    InvoicingPlanItem : String(6),
    @description : 'Billing/Invoicing Plan Number'
    @openapi.in : 'path'
    InvoicingPlan : String(10),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type68,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type69
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderInvoicingPlan_Type;

  @Common.Label : 'Invoicing Plan Item'
  @Core.Description : 'Get related _PurchaseOrderItem'
  @openapi.path : '/PurchaseOrderInvoicingPlanItem/{PurchaseOrder}/{PurchaseOrderItem}/{InvoicingPlanItem}/{InvoicingPlan}/_PurchaseOrderItem'
  function PurchaseOrderInvoicingPlanItem______PurchaseOrderItem(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Item for billing plan/invoice plan/payment cards'
    @openapi.in : 'path'
    InvoicingPlanItem : String(6),
    @description : 'Billing/Invoicing Plan Number'
    @openapi.in : 'path'
    InvoicingPlan : String(10),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type70,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type71
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type;

  @Common.Label : 'Purchase Order Item'
  @Core.Description : 'Get entities from PurchaseOrderItem'
  @openapi.path : '/PurchaseOrderItem'
  function PurchaseOrderItem(
    @description : 'Show only the first n items, see [Paging - Top](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptiontop)'
    @openapi.in : 'query'
    @openapi.name : '$top'
    _top : Integer,
    @description : 'Skip the first n items, see [Paging - Skip](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionskip)'
    @openapi.in : 'query'
    @openapi.name : '$skip'
    _skip : Integer,
    @description : 'Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)'
    @openapi.in : 'query'
    @openapi.name : '$filter'
    _filter : String,
    @description : 'Include count of items, see [Count](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptioncount)'
    @openapi.in : 'query'
    @openapi.name : '$count'
    _count : Boolean,
    @description : 'Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)'
    @openapi.in : 'query'
    @openapi.name : '$orderby'
    _orderby : many anonymous.type72,
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type73,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type74
  ) returns
    @title : 'Collection of PurchaseOrderItem_Type'
    {
      @openapi.name : '@odata.count'
      _odata_count : Order_types.count;
      value : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type;
    };

  @Common.Label : 'Purchase Order Item'
  @Core.Description : 'Get entity from PurchaseOrderItem by key'
  @openapi.path : '/PurchaseOrderItem/{PurchaseOrder}/{PurchaseOrderItem}'
  function PurchaseOrderItem__(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type75,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type76
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type;

  @Common.Label : 'Purchase Order Item'
  @Core.Description : 'Update entity in PurchaseOrderItem'
  @openapi.method : 'PATCH'
  @openapi.path : '/PurchaseOrderItem/{PurchaseOrder}/{PurchaseOrderItem}'
  action PurchaseOrderItem___patch(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @openapi.in : 'body'
    body : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type_update
  );

  @Common.Label : 'Purchase Order Item'
  @Core.Description : 'Delete entity from PurchaseOrderItem'
  @openapi.method : 'DELETE'
  @openapi.path : '/PurchaseOrderItem/{PurchaseOrder}/{PurchaseOrderItem}'
  action PurchaseOrderItem___delete(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5)
  );

  @Common.Label : 'Purchase Order Item'
  @Core.Description : 'Get entities from related _POItemValueAddedService'
  @openapi.path : '/PurchaseOrderItem/{PurchaseOrder}/{PurchaseOrderItem}/_POItemValueAddedService'
  function PurchaseOrderItem____POItemValueAddedService(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Show only the first n items, see [Paging - Top](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptiontop)'
    @openapi.in : 'query'
    @openapi.name : '$top'
    _top : Integer,
    @description : 'Skip the first n items, see [Paging - Skip](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionskip)'
    @openapi.in : 'query'
    @openapi.name : '$skip'
    _skip : Integer,
    @description : 'Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)'
    @openapi.in : 'query'
    @openapi.name : '$filter'
    _filter : String,
    @description : 'Include count of items, see [Count](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptioncount)'
    @openapi.in : 'query'
    @openapi.name : '$count'
    _count : Boolean,
    @description : 'Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)'
    @openapi.in : 'query'
    @openapi.name : '$orderby'
    _orderby : many anonymous.type77,
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type78,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type79
  ) returns
    @title : 'Collection of POItemValueAddedService_Type'
    {
      @openapi.name : '@odata.count'
      _odata_count : Order_types.count;
      value : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POItemValueAddedService_Type;
    };

  @Common.Label : 'Purchase Order Item'
  @Core.Description : 'Add new entity to related _POItemValueAddedService'
  @openapi.path : '/PurchaseOrderItem/{PurchaseOrder}/{PurchaseOrderItem}/_POItemValueAddedService'
  action PurchaseOrderItem____POItemValueAddedService_post(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @openapi.in : 'body'
    body : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POItemValueAddedService_Type_create
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POItemValueAddedService_Type;

  @Common.Label : 'Purchase Order Item'
  @Core.Description : 'Get related _PurchaseOrder'
  @openapi.path : '/PurchaseOrderItem/{PurchaseOrder}/{PurchaseOrderItem}/_PurchaseOrder'
  function PurchaseOrderItem____PurchaseOrder(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type80,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type81
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;

  @Common.Label : 'Purchase Order Item'
  @Core.Description : 'Get entities from related _PurchaseOrderInvoicingPlan'
  @openapi.path : '/PurchaseOrderItem/{PurchaseOrder}/{PurchaseOrderItem}/_PurchaseOrderInvoicingPlan'
  function PurchaseOrderItem____PurchaseOrderInvoicingPlan(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Show only the first n items, see [Paging - Top](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptiontop)'
    @openapi.in : 'query'
    @openapi.name : '$top'
    _top : Integer,
    @description : 'Skip the first n items, see [Paging - Skip](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionskip)'
    @openapi.in : 'query'
    @openapi.name : '$skip'
    _skip : Integer,
    @description : 'Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)'
    @openapi.in : 'query'
    @openapi.name : '$filter'
    _filter : String,
    @description : 'Include count of items, see [Count](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptioncount)'
    @openapi.in : 'query'
    @openapi.name : '$count'
    _count : Boolean,
    @description : 'Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)'
    @openapi.in : 'query'
    @openapi.name : '$orderby'
    _orderby : many anonymous.type82,
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type83,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type84
  ) returns
    @title : 'Collection of PurchaseOrderInvoicingPlan_Type'
    {
      @openapi.name : '@odata.count'
      _odata_count : Order_types.count;
      value : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderInvoicingPlan_Type;
    };

  @Common.Label : 'Purchase Order Item'
  @Core.Description : 'Add new entity to related _PurchaseOrderInvoicingPlan'
  @openapi.path : '/PurchaseOrderItem/{PurchaseOrder}/{PurchaseOrderItem}/_PurchaseOrderInvoicingPlan'
  action PurchaseOrderItem____PurchaseOrderInvoicingPlan_post(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @openapi.in : 'body'
    body : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderInvoicingPlan_Type_create
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderInvoicingPlan_Type;

  @Common.Label : 'Purchase Order Item'
  @Core.Description : 'Get entities from related _PurchaseOrderItemNote'
  @openapi.path : '/PurchaseOrderItem/{PurchaseOrder}/{PurchaseOrderItem}/_PurchaseOrderItemNote'
  function PurchaseOrderItem____PurchaseOrderItemNote(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Show only the first n items, see [Paging - Top](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptiontop)'
    @openapi.in : 'query'
    @openapi.name : '$top'
    _top : Integer,
    @description : 'Skip the first n items, see [Paging - Skip](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionskip)'
    @openapi.in : 'query'
    @openapi.name : '$skip'
    _skip : Integer,
    @description : 'Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)'
    @openapi.in : 'query'
    @openapi.name : '$filter'
    _filter : String,
    @description : 'Include count of items, see [Count](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptioncount)'
    @openapi.in : 'query'
    @openapi.name : '$count'
    _count : Boolean,
    @description : 'Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)'
    @openapi.in : 'query'
    @openapi.name : '$orderby'
    _orderby : many anonymous.type85,
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type86,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type87
  ) returns
    @title : 'Collection of PurchaseOrderItemNote_Type'
    {
      @openapi.name : '@odata.count'
      _odata_count : Order_types.count;
      value : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItemNote_Type;
    };

  @Common.Label : 'Purchase Order Item'
  @Core.Description : 'Add new entity to related _PurchaseOrderItemNote'
  @openapi.path : '/PurchaseOrderItem/{PurchaseOrder}/{PurchaseOrderItem}/_PurchaseOrderItemNote'
  action PurchaseOrderItem____PurchaseOrderItemNote_post(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @openapi.in : 'body'
    body : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItemNote_Type_create
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItemNote_Type;

  @Common.Label : 'Purchase Order Item'
  @Core.Description : 'Get related _PurchaseOrderItemReturn'
  @openapi.path : '/PurchaseOrderItem/{PurchaseOrder}/{PurchaseOrderItem}/_PurchaseOrderItemReturn'
  function PurchaseOrderItem____PurchaseOrderItemReturn(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type88,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type89
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItemReturn_Type;

  @Common.Label : 'Purchase Order Item'
  @Core.Description : 'Get entities from related _PurchaseOrderScheduleLineTP'
  @openapi.path : '/PurchaseOrderItem/{PurchaseOrder}/{PurchaseOrderItem}/_PurchaseOrderScheduleLineTP'
  function PurchaseOrderItem____PurchaseOrderScheduleLineTP(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Show only the first n items, see [Paging - Top](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptiontop)'
    @openapi.in : 'query'
    @openapi.name : '$top'
    _top : Integer,
    @description : 'Skip the first n items, see [Paging - Skip](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionskip)'
    @openapi.in : 'query'
    @openapi.name : '$skip'
    _skip : Integer,
    @description : 'Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)'
    @openapi.in : 'query'
    @openapi.name : '$filter'
    _filter : String,
    @description : 'Include count of items, see [Count](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptioncount)'
    @openapi.in : 'query'
    @openapi.name : '$count'
    _count : Boolean,
    @description : 'Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)'
    @openapi.in : 'query'
    @openapi.name : '$orderby'
    _orderby : many anonymous.type90,
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type91,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type92
  ) returns
    @title : 'Collection of PurchaseOrderScheduleLine_Type'
    {
      @openapi.name : '@odata.count'
      _odata_count : Order_types.count;
      value : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderScheduleLine_Type;
    };

  @Common.Label : 'Purchase Order Item'
  @Core.Description : 'Add new entity to related _PurchaseOrderScheduleLineTP'
  @openapi.path : '/PurchaseOrderItem/{PurchaseOrder}/{PurchaseOrderItem}/_PurchaseOrderScheduleLineTP'
  action PurchaseOrderItem____PurchaseOrderScheduleLineTP_post(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @openapi.in : 'body'
    body : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderScheduleLine_Type_create
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderScheduleLine_Type;

  @Common.Label : 'Purchase Order Item'
  @Core.Description : 'Get entities from related _PurOrdAccountAssignment'
  @openapi.path : '/PurchaseOrderItem/{PurchaseOrder}/{PurchaseOrderItem}/_PurOrdAccountAssignment'
  function PurchaseOrderItem____PurOrdAccountAssignment(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Show only the first n items, see [Paging - Top](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptiontop)'
    @openapi.in : 'query'
    @openapi.name : '$top'
    _top : Integer,
    @description : 'Skip the first n items, see [Paging - Skip](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionskip)'
    @openapi.in : 'query'
    @openapi.name : '$skip'
    _skip : Integer,
    @description : 'Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)'
    @openapi.in : 'query'
    @openapi.name : '$filter'
    _filter : String,
    @description : 'Include count of items, see [Count](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptioncount)'
    @openapi.in : 'query'
    @openapi.name : '$count'
    _count : Boolean,
    @description : 'Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)'
    @openapi.in : 'query'
    @openapi.name : '$orderby'
    _orderby : many anonymous.type93,
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type94,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type95
  ) returns
    @title : 'Collection of PurchaseOrderAccountAssignment_Type'
    {
      @openapi.name : '@odata.count'
      _odata_count : Order_types.count;
      value : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderAccountAssignment_Type;
    };

  @Common.Label : 'Purchase Order Item'
  @Core.Description : 'Add new entity to related _PurOrdAccountAssignment'
  @openapi.path : '/PurchaseOrderItem/{PurchaseOrder}/{PurchaseOrderItem}/_PurOrdAccountAssignment'
  action PurchaseOrderItem____PurOrdAccountAssignment_post(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @openapi.in : 'body'
    body : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderAccountAssignment_Type_create
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderAccountAssignment_Type;

  @Common.Label : 'Purchase Order Item'
  @Core.Description : 'Get entities from related _PurOrdPricingElement'
  @openapi.path : '/PurchaseOrderItem/{PurchaseOrder}/{PurchaseOrderItem}/_PurOrdPricingElement'
  function PurchaseOrderItem____PurOrdPricingElement(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Show only the first n items, see [Paging - Top](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptiontop)'
    @openapi.in : 'query'
    @openapi.name : '$top'
    _top : Integer,
    @description : 'Skip the first n items, see [Paging - Skip](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionskip)'
    @openapi.in : 'query'
    @openapi.name : '$skip'
    _skip : Integer,
    @description : 'Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)'
    @openapi.in : 'query'
    @openapi.name : '$filter'
    _filter : String,
    @description : 'Include count of items, see [Count](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptioncount)'
    @openapi.in : 'query'
    @openapi.name : '$count'
    _count : Boolean,
    @description : 'Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)'
    @openapi.in : 'query'
    @openapi.name : '$orderby'
    _orderby : many anonymous.type96,
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type97,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type98
  ) returns
    @title : 'Collection of PurOrderItemPricingElement_Type'
    {
      @openapi.name : '@odata.count'
      _odata_count : Order_types.count;
      value : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurOrderItemPricingElement_Type;
    };

  @Common.Label : 'Purchase Order Item'
  @Core.Description : 'Add new entity to related _PurOrdPricingElement'
  @openapi.path : '/PurchaseOrderItem/{PurchaseOrder}/{PurchaseOrderItem}/_PurOrdPricingElement'
  action PurchaseOrderItem____PurOrdPricingElement_post(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @openapi.in : 'body'
    body : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurOrderItemPricingElement_Type_create
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurOrderItemPricingElement_Type;

  @Common.Label : 'Item Notes'
  @Core.Description : 'Get entities from PurchaseOrderItemNote'
  @openapi.path : '/PurchaseOrderItemNote'
  function PurchaseOrderItemNote(
    @description : 'Show only the first n items, see [Paging - Top](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptiontop)'
    @openapi.in : 'query'
    @openapi.name : '$top'
    _top : Integer,
    @description : 'Skip the first n items, see [Paging - Skip](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionskip)'
    @openapi.in : 'query'
    @openapi.name : '$skip'
    _skip : Integer,
    @description : 'Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)'
    @openapi.in : 'query'
    @openapi.name : '$filter'
    _filter : String,
    @description : 'Include count of items, see [Count](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptioncount)'
    @openapi.in : 'query'
    @openapi.name : '$count'
    _count : Boolean,
    @description : 'Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)'
    @openapi.in : 'query'
    @openapi.name : '$orderby'
    _orderby : many anonymous.type99,
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type100,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type101
  ) returns
    @title : 'Collection of PurchaseOrderItemNote_Type'
    {
      @openapi.name : '@odata.count'
      _odata_count : Order_types.count;
      value : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItemNote_Type;
    };

  @Common.Label : 'Item Notes'
  @Core.Description : 'Get entity from PurchaseOrderItemNote by key'
  @openapi.path : '/PurchaseOrderItemNote/{PurchaseOrder}/{PurchaseOrderItem}/{TextObjectType}/{Language}'
  function PurchaseOrderItemNote____(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Text ID'
    @openapi.in : 'path'
    TextObjectType : String(4),
    @description : 'Language Key'
    @openapi.in : 'path'
    Language : String(2),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type102,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type103
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItemNote_Type;

  @Common.Label : 'Item Notes'
  @Core.Description : 'Get related _PurchaseOrder'
  @openapi.path : '/PurchaseOrderItemNote/{PurchaseOrder}/{PurchaseOrderItem}/{TextObjectType}/{Language}/_PurchaseOrder'
  function PurchaseOrderItemNote______PurchaseOrder(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Text ID'
    @openapi.in : 'path'
    TextObjectType : String(4),
    @description : 'Language Key'
    @openapi.in : 'path'
    Language : String(2),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type104,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type105
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;

  @Common.Label : 'Item Notes'
  @Core.Description : 'Get related _PurchaseOrderItem'
  @openapi.path : '/PurchaseOrderItemNote/{PurchaseOrder}/{PurchaseOrderItem}/{TextObjectType}/{Language}/_PurchaseOrderItem'
  function PurchaseOrderItemNote______PurchaseOrderItem(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Text ID'
    @openapi.in : 'path'
    TextObjectType : String(4),
    @description : 'Language Key'
    @openapi.in : 'path'
    Language : String(2),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type106,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type107
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type;

  @Common.Label : 'Return Purchase Order Item'
  @Core.Description : 'Get entities from PurchaseOrderItemReturn'
  @openapi.path : '/PurchaseOrderItemReturn'
  function PurchaseOrderItemReturn(
    @description : 'Show only the first n items, see [Paging - Top](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptiontop)'
    @openapi.in : 'query'
    @openapi.name : '$top'
    _top : Integer,
    @description : 'Skip the first n items, see [Paging - Skip](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionskip)'
    @openapi.in : 'query'
    @openapi.name : '$skip'
    _skip : Integer,
    @description : 'Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)'
    @openapi.in : 'query'
    @openapi.name : '$filter'
    _filter : String,
    @description : 'Include count of items, see [Count](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptioncount)'
    @openapi.in : 'query'
    @openapi.name : '$count'
    _count : Boolean,
    @description : 'Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)'
    @openapi.in : 'query'
    @openapi.name : '$orderby'
    _orderby : many anonymous.type108,
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type109,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type110
  ) returns
    @title : 'Collection of PurchaseOrderItemReturn_Type'
    {
      @openapi.name : '@odata.count'
      _odata_count : Order_types.count;
      value : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItemReturn_Type;
    };

  @Common.Label : 'Return Purchase Order Item'
  @Core.Description : 'Get entity from PurchaseOrderItemReturn by key'
  @openapi.path : '/PurchaseOrderItemReturn/{PurchaseOrder}/{PurchaseOrderItem}'
  function PurchaseOrderItemReturn__(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type111,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type112
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItemReturn_Type;

  @Common.Label : 'Return Purchase Order Item'
  @Core.Description : 'Update entity in PurchaseOrderItemReturn'
  @openapi.method : 'PATCH'
  @openapi.path : '/PurchaseOrderItemReturn/{PurchaseOrder}/{PurchaseOrderItem}'
  action PurchaseOrderItemReturn___patch(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @openapi.in : 'body'
    body : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItemReturn_Type_update
  );

  @Common.Label : 'Return Purchase Order Item'
  @Core.Description : 'Get related _PurchaseOrder'
  @openapi.path : '/PurchaseOrderItemReturn/{PurchaseOrder}/{PurchaseOrderItem}/_PurchaseOrder'
  function PurchaseOrderItemReturn____PurchaseOrder(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type113,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type114
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;

  @Common.Label : 'Return Purchase Order Item'
  @Core.Description : 'Get related _PurchaseOrderItem'
  @openapi.path : '/PurchaseOrderItemReturn/{PurchaseOrder}/{PurchaseOrderItem}/_PurchaseOrderItem'
  function PurchaseOrderItemReturn____PurchaseOrderItem(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type115,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type116
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type;

  @Common.Label : 'Return Purchase Order Item'
  @Core.Description : 'Get entities from related _PurOrdItmRetProcNxtPlant'
  @openapi.path : '/PurchaseOrderItemReturn/{PurchaseOrder}/{PurchaseOrderItem}/_PurOrdItmRetProcNxtPlant'
  function PurchaseOrderItemReturn____PurOrdItmRetProcNxtPlant(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Show only the first n items, see [Paging - Top](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptiontop)'
    @openapi.in : 'query'
    @openapi.name : '$top'
    _top : Integer,
    @description : 'Skip the first n items, see [Paging - Skip](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionskip)'
    @openapi.in : 'query'
    @openapi.name : '$skip'
    _skip : Integer,
    @description : 'Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)'
    @openapi.in : 'query'
    @openapi.name : '$filter'
    _filter : String,
    @description : 'Include count of items, see [Count](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptioncount)'
    @openapi.in : 'query'
    @openapi.name : '$count'
    _count : Boolean,
    @description : 'Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)'
    @openapi.in : 'query'
    @openapi.name : '$orderby'
    _orderby : many anonymous.type117,
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type118,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type119
  ) returns
    @title : 'Collection of ProcNxtPlantsForPurOrdItmRets_Type'
    {
      @openapi.name : '@odata.count'
      _odata_count : Order_types.count;
      value : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_ProcNxtPlantsForPurOrdItmRets_Type;
    };

  @Common.Label : 'Return Purchase Order Item'
  @Core.Description : 'Add new entity to related _PurOrdItmRetProcNxtPlant'
  @openapi.path : '/PurchaseOrderItemReturn/{PurchaseOrder}/{PurchaseOrderItem}/_PurOrdItmRetProcNxtPlant'
  action PurchaseOrderItemReturn____PurOrdItmRetProcNxtPlant_post(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @openapi.in : 'body'
    body : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_ProcNxtPlantsForPurOrdItmRets_Type_create
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_ProcNxtPlantsForPurOrdItmRets_Type;

  @Common.Label : 'Header Notes'
  @Core.Description : 'Get entities from PurchaseOrderNote'
  @openapi.path : '/PurchaseOrderNote'
  function PurchaseOrderNote(
    @description : 'Show only the first n items, see [Paging - Top](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptiontop)'
    @openapi.in : 'query'
    @openapi.name : '$top'
    _top : Integer,
    @description : 'Skip the first n items, see [Paging - Skip](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionskip)'
    @openapi.in : 'query'
    @openapi.name : '$skip'
    _skip : Integer,
    @description : 'Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)'
    @openapi.in : 'query'
    @openapi.name : '$filter'
    _filter : String,
    @description : 'Include count of items, see [Count](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptioncount)'
    @openapi.in : 'query'
    @openapi.name : '$count'
    _count : Boolean,
    @description : 'Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)'
    @openapi.in : 'query'
    @openapi.name : '$orderby'
    _orderby : many anonymous.type120,
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type121,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type122
  ) returns
    @title : 'Collection of PurchaseOrderNote_Type'
    {
      @openapi.name : '@odata.count'
      _odata_count : Order_types.count;
      value : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderNote_Type;
    };

  @Common.Label : 'Header Notes'
  @Core.Description : 'Get entity from PurchaseOrderNote by key'
  @openapi.path : '/PurchaseOrderNote/{PurchaseOrder}/{TextObjectType}/{Language}'
  function PurchaseOrderNote___(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Text ID'
    @openapi.in : 'path'
    TextObjectType : String(4),
    @description : 'Language Key'
    @openapi.in : 'path'
    Language : String(2),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type123,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type124
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderNote_Type;

  @Common.Label : 'Header Notes'
  @Core.Description : 'Get related _PurchaseOrder'
  @openapi.path : '/PurchaseOrderNote/{PurchaseOrder}/{TextObjectType}/{Language}/_PurchaseOrder'
  function PurchaseOrderNote_____PurchaseOrder(
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Text ID'
    @openapi.in : 'path'
    TextObjectType : String(4),
    @description : 'Language Key'
    @openapi.in : 'path'
    Language : String(2),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type125,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type126
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;

  @Common.Label : 'Partner'
  @Core.Description : 'Get related _PurchaseOrderTP'
  @openapi.path : '/PurchaseOrderPartner/{PurchaseOrder}/{PartnerFunction}/_PurchaseOrderTP'
  function PurchaseOrderPartner____PurchaseOrderTP(
    @description : 'Purchasing Document Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Partner Function'
    @openapi.in : 'path'
    PartnerFunction : String(2),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type127,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type128
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;

  @Common.Label : 'Schedule Lines'
  @Core.Description : 'Get entities from PurchaseOrderScheduleLine'
  @openapi.path : '/PurchaseOrderScheduleLine'
  function PurchaseOrderScheduleLine(
    @description : 'Show only the first n items, see [Paging - Top](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptiontop)'
    @openapi.in : 'query'
    @openapi.name : '$top'
    _top : Integer,
    @description : 'Skip the first n items, see [Paging - Skip](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionskip)'
    @openapi.in : 'query'
    @openapi.name : '$skip'
    _skip : Integer,
    @description : 'Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)'
    @openapi.in : 'query'
    @openapi.name : '$filter'
    _filter : String,
    @description : 'Include count of items, see [Count](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptioncount)'
    @openapi.in : 'query'
    @openapi.name : '$count'
    _count : Boolean,
    @description : 'Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)'
    @openapi.in : 'query'
    @openapi.name : '$orderby'
    _orderby : many anonymous.type129,
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type130,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type131
  ) returns
    @title : 'Collection of PurchaseOrderScheduleLine_Type'
    {
      @openapi.name : '@odata.count'
      _odata_count : Order_types.count;
      value : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderScheduleLine_Type;
    };

  @Common.Label : 'Schedule Lines'
  @Core.Description : 'Get entity from PurchaseOrderScheduleLine by key'
  @openapi.path : '/PurchaseOrderScheduleLine/{PurchaseOrder}/{PurchaseOrderItem}/{ScheduleLine}'
  function PurchaseOrderScheduleLine___(
    @description : 'Purchasing Document Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchasing Document'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Delivery Schedule Line Counter'
    @openapi.in : 'path'
    ScheduleLine : String(4),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type132,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type133
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderScheduleLine_Type;

  @Common.Label : 'Schedule Lines'
  @Core.Description : 'Update entity in PurchaseOrderScheduleLine'
  @openapi.method : 'PATCH'
  @openapi.path : '/PurchaseOrderScheduleLine/{PurchaseOrder}/{PurchaseOrderItem}/{ScheduleLine}'
  action PurchaseOrderScheduleLine____patch(
    @description : 'Purchasing Document Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchasing Document'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Delivery Schedule Line Counter'
    @openapi.in : 'path'
    ScheduleLine : String(4),
    @openapi.in : 'body'
    body : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderScheduleLine_Type_update
  );

  @Common.Label : 'Schedule Lines'
  @Core.Description : 'Get related _PurchaseOrder'
  @openapi.path : '/PurchaseOrderScheduleLine/{PurchaseOrder}/{PurchaseOrderItem}/{ScheduleLine}/_PurchaseOrder'
  function PurchaseOrderScheduleLine_____PurchaseOrder(
    @description : 'Purchasing Document Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchasing Document'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Delivery Schedule Line Counter'
    @openapi.in : 'path'
    ScheduleLine : String(4),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type134,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type135
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;

  @Common.Label : 'Schedule Lines'
  @Core.Description : 'Get related _PurchaseOrderItem'
  @openapi.path : '/PurchaseOrderScheduleLine/{PurchaseOrder}/{PurchaseOrderItem}/{ScheduleLine}/_PurchaseOrderItem'
  function PurchaseOrderScheduleLine_____PurchaseOrderItem(
    @description : 'Purchasing Document Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchasing Document'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Delivery Schedule Line Counter'
    @openapi.in : 'path'
    ScheduleLine : String(4),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type136,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type137
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type;

  @Common.Label : 'Schedule Lines'
  @Core.Description : 'Get entities from related _SubcontractingComponent'
  @openapi.path : '/PurchaseOrderScheduleLine/{PurchaseOrder}/{PurchaseOrderItem}/{ScheduleLine}/_SubcontractingComponent'
  function PurchaseOrderScheduleLine_____SubcontractingComponent(
    @description : 'Purchasing Document Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchasing Document'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Delivery Schedule Line Counter'
    @openapi.in : 'path'
    ScheduleLine : String(4),
    @description : 'Show only the first n items, see [Paging - Top](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptiontop)'
    @openapi.in : 'query'
    @openapi.name : '$top'
    _top : Integer,
    @description : 'Skip the first n items, see [Paging - Skip](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionskip)'
    @openapi.in : 'query'
    @openapi.name : '$skip'
    _skip : Integer,
    @description : 'Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)'
    @openapi.in : 'query'
    @openapi.name : '$filter'
    _filter : String,
    @description : 'Include count of items, see [Count](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptioncount)'
    @openapi.in : 'query'
    @openapi.name : '$count'
    _count : Boolean,
    @description : 'Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)'
    @openapi.in : 'query'
    @openapi.name : '$orderby'
    _orderby : many anonymous.type138,
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type139,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type140
  ) returns
    @title : 'Collection of POSubcontractingComponent_Type'
    {
      @openapi.name : '@odata.count'
      _odata_count : Order_types.count;
      value : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POSubcontractingComponent_Type;
    };

  @Common.Label : 'Schedule Lines'
  @Core.Description : 'Add new entity to related _SubcontractingComponent'
  @openapi.path : '/PurchaseOrderScheduleLine/{PurchaseOrder}/{PurchaseOrderItem}/{ScheduleLine}/_SubcontractingComponent'
  action PurchaseOrderScheduleLine_____SubcontractingComponent_post(
    @description : 'Purchasing Document Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchasing Document'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Delivery Schedule Line Counter'
    @openapi.in : 'path'
    ScheduleLine : String(4),
    @openapi.in : 'body'
    body : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POSubcontractingComponent_Type_create
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POSubcontractingComponent_Type;

  @Common.Label : 'Supplier Address'
  @Core.Description : 'Update entity in PurchaseOrderSupplierAddress'
  @openapi.method : 'PATCH'
  @openapi.path : '/PurchaseOrderSupplierAddress/{SupplierAddressID}/{PurchaseOrder}'
  action PurchaseOrderSupplierAddress___patch(
    @description : 'Address Number'
    @openapi.in : 'path'
    SupplierAddressID : String(10),
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @openapi.in : 'body'
    body : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderSupplierAddress_Type_update
  );

  @Common.Label : 'Supplier Address'
  @Core.Description : 'Get related _PurchaseOrderTP'
  @openapi.path : '/PurchaseOrderSupplierAddress/{SupplierAddressID}/{PurchaseOrder}/_PurchaseOrderTP'
  function PurchaseOrderSupplierAddress____PurchaseOrderTP(
    @description : 'Address Number'
    @openapi.in : 'path'
    SupplierAddressID : String(10),
    @description : 'Purchase Order Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type141,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type142
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;

  @Common.Label : 'Item Delivery Address'
  @Core.Description : 'Update entity in PurOrderItemDeliveryAddress'
  @openapi.method : 'PATCH'
  @openapi.path : '/PurOrderItemDeliveryAddress/{PurchaseOrder}/{PurchaseOrderItem}/{DeliveryAddressID}'
  action PurOrderItemDeliveryAddress____patch(
    @description : 'Purchasing Document Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Manual address number in purchasing document item'
    @openapi.in : 'path'
    DeliveryAddressID : String(10),
    @openapi.in : 'body'
    body : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurOrderItemDeliveryAddress_Type_update
  );

  @Common.Label : 'Item Delivery Address'
  @Core.Description : 'Get related _PurchaseOrder'
  @openapi.path : '/PurOrderItemDeliveryAddress/{PurchaseOrder}/{PurchaseOrderItem}/{DeliveryAddressID}/_PurchaseOrder'
  function PurOrderItemDeliveryAddress_____PurchaseOrder(
    @description : 'Purchasing Document Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Manual address number in purchasing document item'
    @openapi.in : 'path'
    DeliveryAddressID : String(10),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type143,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type144
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;

  @Common.Label : 'Item Delivery Address'
  @Core.Description : 'Get related _PurchaseOrderItem'
  @openapi.path : '/PurOrderItemDeliveryAddress/{PurchaseOrder}/{PurchaseOrderItem}/{DeliveryAddressID}/_PurchaseOrderItem'
  function PurOrderItemDeliveryAddress_____PurchaseOrderItem(
    @description : 'Purchasing Document Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchase Order'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Manual address number in purchasing document item'
    @openapi.in : 'path'
    DeliveryAddressID : String(10),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type145,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type146
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type;

  @Common.Label : 'Pricing Element'
  @Core.Description : 'Get entities from PurOrderItemPricingElement'
  @openapi.path : '/PurOrderItemPricingElement'
  function PurOrderItemPricingElement(
    @description : 'Show only the first n items, see [Paging - Top](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptiontop)'
    @openapi.in : 'query'
    @openapi.name : '$top'
    _top : Integer,
    @description : 'Skip the first n items, see [Paging - Skip](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionskip)'
    @openapi.in : 'query'
    @openapi.name : '$skip'
    _skip : Integer,
    @description : 'Filter items by property values, see [Filtering](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionfilter)'
    @openapi.in : 'query'
    @openapi.name : '$filter'
    _filter : String,
    @description : 'Include count of items, see [Count](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptioncount)'
    @openapi.in : 'query'
    @openapi.name : '$count'
    _count : Boolean,
    @description : 'Order items by property values, see [Sorting](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionorderby)'
    @openapi.in : 'query'
    @openapi.name : '$orderby'
    _orderby : many anonymous.type147,
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type148,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type149
  ) returns
    @title : 'Collection of PurOrderItemPricingElement_Type'
    {
      @openapi.name : '@odata.count'
      _odata_count : Order_types.count;
      value : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurOrderItemPricingElement_Type;
    };

  @Common.Label : 'Pricing Element'
  @Core.Description : 'Get entity from PurOrderItemPricingElement by key'
  @openapi.path : '/PurOrderItemPricingElement/{PurchaseOrder}/{PurchaseOrderItem}/{PricingDocument}/{PricingDocumentItem}/{PricingProcedureStep}/{PricingProcedureCounter}'
  function PurOrderItemPricingElement______(
    @description : 'Purchasing Document Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchasing Document'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Number of the Document Condition'
    @openapi.in : 'path'
    PricingDocument : String(10),
    @description : 'Condition item number'
    @openapi.in : 'path'
    PricingDocumentItem : String(6),
    @description : 'Step Number'
    @openapi.in : 'path'
    PricingProcedureStep : String(3),
    @description : 'Condition Counter'
    @openapi.in : 'path'
    PricingProcedureCounter : String(3),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type150,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type151
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurOrderItemPricingElement_Type;

  @Common.Label : 'Pricing Element'
  @Core.Description : 'Update entity in PurOrderItemPricingElement'
  @openapi.method : 'PATCH'
  @openapi.path : '/PurOrderItemPricingElement/{PurchaseOrder}/{PurchaseOrderItem}/{PricingDocument}/{PricingDocumentItem}/{PricingProcedureStep}/{PricingProcedureCounter}'
  action PurOrderItemPricingElement_______patch(
    @description : 'Purchasing Document Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchasing Document'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Number of the Document Condition'
    @openapi.in : 'path'
    PricingDocument : String(10),
    @description : 'Condition item number'
    @openapi.in : 'path'
    PricingDocumentItem : String(6),
    @description : 'Step Number'
    @openapi.in : 'path'
    PricingProcedureStep : String(3),
    @description : 'Condition Counter'
    @openapi.in : 'path'
    PricingProcedureCounter : String(3),
    @openapi.in : 'body'
    body : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurOrderItemPricingElement_Type_update
  );

  @Common.Label : 'Pricing Element'
  @Core.Description : 'Get related _PurchaseOrder'
  @openapi.path : '/PurOrderItemPricingElement/{PurchaseOrder}/{PurchaseOrderItem}/{PricingDocument}/{PricingDocumentItem}/{PricingProcedureStep}/{PricingProcedureCounter}/_PurchaseOrder'
  function PurOrderItemPricingElement________PurchaseOrder(
    @description : 'Purchasing Document Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchasing Document'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Number of the Document Condition'
    @openapi.in : 'path'
    PricingDocument : String(10),
    @description : 'Condition item number'
    @openapi.in : 'path'
    PricingDocumentItem : String(6),
    @description : 'Step Number'
    @openapi.in : 'path'
    PricingProcedureStep : String(3),
    @description : 'Condition Counter'
    @openapi.in : 'path'
    PricingProcedureCounter : String(3),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type152,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type153
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;

  @Common.Label : 'Pricing Element'
  @Core.Description : 'Get related _PurchaseOrderItem'
  @openapi.path : '/PurOrderItemPricingElement/{PurchaseOrder}/{PurchaseOrderItem}/{PricingDocument}/{PricingDocumentItem}/{PricingProcedureStep}/{PricingProcedureCounter}/_PurchaseOrderItem'
  function PurOrderItemPricingElement________PurchaseOrderItem(
    @description : 'Purchasing Document Number'
    @openapi.in : 'path'
    PurchaseOrder : String(10),
    @description : 'Item Number of Purchasing Document'
    @openapi.in : 'path'
    PurchaseOrderItem : String(5),
    @description : 'Number of the Document Condition'
    @openapi.in : 'path'
    PricingDocument : String(10),
    @description : 'Condition item number'
    @openapi.in : 'path'
    PricingDocumentItem : String(6),
    @description : 'Step Number'
    @openapi.in : 'path'
    PricingProcedureStep : String(3),
    @description : 'Condition Counter'
    @openapi.in : 'path'
    PricingProcedureCounter : String(3),
    @description : 'Select properties to be returned, see [Select](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionselect)'
    @openapi.in : 'query'
    @openapi.name : '$select'
    _select : many anonymous.type154,
    @description : 'Expand related entities, see [Expand](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptionexpand)'
    @openapi.in : 'query'
    @openapi.name : '$expand'
    _expand : many anonymous.type155
  ) returns Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type;

  @Common.Label : 'Batch Requests'
  @Core.Description : 'Send a group of requests'
  @Core.LongDescription : `Group multiple requests into a single request payload, see [Batch Requests](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_BatchRequests).

*Please note that "Try it out" is not supported for this request.*`
  @openapi.path : '/$batch'
  action _batch_post(
    @openapi.contentType : 'multipart/mixed;boundary=request-separator'
    @openapi.in : 'body'
    body : String
  ) returns
    @openapi.contentType : 'multipart/mixed'
    String;

  @assert.range : true
  type anonymous.type0 : String enum {
    PurchaseOrder;
    PurchaseOrder_desc = 'PurchaseOrder desc';
    PurchaseOrderItem;
    PurchaseOrderItem_desc = 'PurchaseOrderItem desc';
    NumberOfNextPlants;
    NumberOfNextPlants_desc = 'NumberOfNextPlants desc';
    NextPlantForFollowUpActivity;
    NextPlantForFollowUpActivity_desc = 'NextPlantForFollowUpActivity desc';
    SAP__Messages;
    SAP__Messages_desc = 'SAP__Messages desc';
  };

  @assert.range : true
  type anonymous.type1 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    NumberOfNextPlants;
    NextPlantForFollowUpActivity;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type2 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItemReturn;
  };

  @assert.range : true
  type anonymous.type3 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    NumberOfNextPlants;
    NextPlantForFollowUpActivity;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type4 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItemReturn;
  };

  @assert.range : true
  type anonymous.type5 : String enum {
    PurchaseOrder;
    PurchaseOrderType;
    PurchaseOrderSubtype;
    PurchasingDocumentOrigin;
    PurchasingDocumentProcessCode;
    CreatedByUser;
    CreationDate;
    PurchaseOrderDate;
    LastChangeDateTime;
    ValidityStartDate;
    ValidityEndDate;
    Language;
    PurchaseOrderDeletionCode;
    ReleaseIsNotCompleted;
    PurchasingCompletenessStatus;
    PurchasingProcessingStatus;
    PurgReleaseSequenceStatus;
    ReleaseCode;
    PurchasingReleaseStrategy;
    PurgReasonForDocCancellation;
    CompanyCode;
    PurchasingOrganization;
    PurchasingGroup;
    Supplier;
    ManualSupplierAddressID;
    SupplierAddressID;
    SupplierRespSalesPersonName;
    SupplierPhoneNumber;
    SupplyingSupplier;
    SupplyingPlant;
    InvoicingParty;
    Customer;
    PurchaseContract;
    SupplierQuotationExternalID;
    QuotationSubmissionDate;
    ItemNumberIntervalForSubItems;
    PaymentTerms;
    CashDiscount1Days;
    CashDiscount2Days;
    NetPaymentDays;
    CashDiscount1Percent;
    CashDiscount2Percent;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsVersion;
    IncotermsLocation1;
    IncotermsLocation2;
    IsIntrastatReportingRelevant;
    IsIntrastatReportingExcluded;
    CorrespncExternalReference;
    CorrespncInternalReference;
    PricingDocument;
    PricingProcedure;
    DocumentCurrency;
    ExchangeRate;
    ExchangeRateIsFixed;
    TaxReturnCountry;
    VATRegistrationCountry;
    PurgAggrgdProdCmplncSuplrSts;
    PurgAggrgdProdMarketabilitySts;
    PurgAggrgdSftyDataSheetStatus;
    PurgProdCmplncTotDngrsGoodsSts;
    PurchasingCollectiveNumber;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type6 : String enum {
    _ = '*';
    _PurchaseOrderItem;
    _PurchaseOrderNote;
    _PurchaseOrderPartner;
    _SupplierAddress;
  };

  @assert.range : true
  type anonymous.type7 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    PurchaseOrderItemUniqueID;
    Plant;
    ReturnsFollowUpActivity;
    ItemIsRejectedBySupplier;
    SupplierRetMatlAuthzn;
    SuplrRetMatlAuthznIsRequired;
    ReplacementMaterialIsRequested;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type8 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItem;
    _PurOrdItmRetProcNxtPlant;
  };

  @assert.range : true
  type anonymous.type9 : String enum {
    PurchaseOrder;
    PurchaseOrder_desc = 'PurchaseOrder desc';
    PurchaseOrderItem;
    PurchaseOrderItem_desc = 'PurchaseOrderItem desc';
    ValueAddedServiceType;
    ValueAddedServiceType_desc = 'ValueAddedServiceType desc';
    ValueAddedSubServiceType;
    ValueAddedSubServiceType_desc = 'ValueAddedSubServiceType desc';
    ValueAddedServiceProduct;
    ValueAddedServiceProduct_desc = 'ValueAddedServiceProduct desc';
    ValAddedSrvcHasToBeOrdered;
    ValAddedSrvcHasToBeOrdered_desc = 'ValAddedSrvcHasToBeOrdered desc';
    ValAddedSrvcIncrement;
    ValAddedSrvcIncrement_desc = 'ValAddedSrvcIncrement desc';
    ValueAddedServiceChargeCode;
    ValueAddedServiceChargeCode_desc = 'ValueAddedServiceChargeCode desc';
    ValAddedSrvcIsCreatedManually;
    ValAddedSrvcIsCreatedManually_desc = 'ValAddedSrvcIsCreatedManually desc';
    ValueAddedServiceDeletionCode;
    ValueAddedServiceDeletionCode_desc = 'ValueAddedServiceDeletionCode desc';
    ValAddedSrvcItemNumberInMM;
    ValAddedSrvcItemNumberInMM_desc = 'ValAddedSrvcItemNumberInMM desc';
    ValueAddedServiceText1;
    ValueAddedServiceText1_desc = 'ValueAddedServiceText1 desc';
    ValueAddedServiceText2;
    ValueAddedServiceText2_desc = 'ValueAddedServiceText2 desc';
    ValueAddedServiceText3;
    ValueAddedServiceText3_desc = 'ValueAddedServiceText3 desc';
    ValAddedSrvcTransactionNumber;
    ValAddedSrvcTransactionNumber_desc = 'ValAddedSrvcTransactionNumber desc';
    ValAddedSrvcItemGroup;
    ValAddedSrvcItemGroup_desc = 'ValAddedSrvcItemGroup desc';
    ValAddedSrvcItemNumber;
    ValAddedSrvcItemNumber_desc = 'ValAddedSrvcItemNumber desc';
    SAP__Messages;
    SAP__Messages_desc = 'SAP__Messages desc';
  };

  @assert.range : true
  type anonymous.type10 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    ValueAddedServiceType;
    ValueAddedSubServiceType;
    ValueAddedServiceProduct;
    ValAddedSrvcHasToBeOrdered;
    ValAddedSrvcIncrement;
    ValueAddedServiceChargeCode;
    ValAddedSrvcIsCreatedManually;
    ValueAddedServiceDeletionCode;
    ValAddedSrvcItemNumberInMM;
    ValueAddedServiceText1;
    ValueAddedServiceText2;
    ValueAddedServiceText3;
    ValueAddedServiceLongText;
    ValAddedSrvcTransactionNumber;
    ValAddedSrvcItemGroup;
    ValAddedSrvcItemNumber;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type11 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItem;
  };

  @assert.range : true
  type anonymous.type12 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    ValueAddedServiceType;
    ValueAddedSubServiceType;
    ValueAddedServiceProduct;
    ValAddedSrvcHasToBeOrdered;
    ValAddedSrvcIncrement;
    ValueAddedServiceChargeCode;
    ValAddedSrvcIsCreatedManually;
    ValueAddedServiceDeletionCode;
    ValAddedSrvcItemNumberInMM;
    ValueAddedServiceText1;
    ValueAddedServiceText2;
    ValueAddedServiceText3;
    ValueAddedServiceLongText;
    ValAddedSrvcTransactionNumber;
    ValAddedSrvcItemGroup;
    ValAddedSrvcItemNumber;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type13 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItem;
  };

  @assert.range : true
  type anonymous.type14 : String enum {
    PurchaseOrder;
    PurchaseOrderType;
    PurchaseOrderSubtype;
    PurchasingDocumentOrigin;
    PurchasingDocumentProcessCode;
    CreatedByUser;
    CreationDate;
    PurchaseOrderDate;
    LastChangeDateTime;
    ValidityStartDate;
    ValidityEndDate;
    Language;
    PurchaseOrderDeletionCode;
    ReleaseIsNotCompleted;
    PurchasingCompletenessStatus;
    PurchasingProcessingStatus;
    PurgReleaseSequenceStatus;
    ReleaseCode;
    PurchasingReleaseStrategy;
    PurgReasonForDocCancellation;
    CompanyCode;
    PurchasingOrganization;
    PurchasingGroup;
    Supplier;
    ManualSupplierAddressID;
    SupplierAddressID;
    SupplierRespSalesPersonName;
    SupplierPhoneNumber;
    SupplyingSupplier;
    SupplyingPlant;
    InvoicingParty;
    Customer;
    PurchaseContract;
    SupplierQuotationExternalID;
    QuotationSubmissionDate;
    ItemNumberIntervalForSubItems;
    PaymentTerms;
    CashDiscount1Days;
    CashDiscount2Days;
    NetPaymentDays;
    CashDiscount1Percent;
    CashDiscount2Percent;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsVersion;
    IncotermsLocation1;
    IncotermsLocation2;
    IsIntrastatReportingRelevant;
    IsIntrastatReportingExcluded;
    CorrespncExternalReference;
    CorrespncInternalReference;
    PricingDocument;
    PricingProcedure;
    DocumentCurrency;
    ExchangeRate;
    ExchangeRateIsFixed;
    TaxReturnCountry;
    VATRegistrationCountry;
    PurgAggrgdProdCmplncSuplrSts;
    PurgAggrgdProdMarketabilitySts;
    PurgAggrgdSftyDataSheetStatus;
    PurgProdCmplncTotDngrsGoodsSts;
    PurchasingCollectiveNumber;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type15 : String enum {
    _ = '*';
    _PurchaseOrderItem;
    _PurchaseOrderNote;
    _PurchaseOrderPartner;
    _SupplierAddress;
  };

  @assert.range : true
  type anonymous.type16 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    PurchaseOrderCategory;
    DocumentCurrency;
    PurchasingDocumentDeletionCode;
    MaterialGroup;
    Material;
    MaterialType;
    SupplierMaterialNumber;
    SupplierSubrange;
    ManufacturerPartNmbr;
    Manufacturer;
    ManufacturerMaterial;
    PurchaseOrderItemText;
    ProductTypeCode;
    CompanyCode;
    Plant;
    ManualDeliveryAddressID;
    ReferenceDeliveryAddressID;
    Customer;
    Subcontractor;
    SupplierIsSubcontractor;
    CrossPlantConfigurableProduct;
    ArticleCategory;
    PlndOrderReplnmtElmntType;
    ProductPurchasePointsQtyUnit;
    ProductPurchasePointsQty;
    StorageLocation;
    PurchaseOrderQuantityUnit;
    OrderItemQtyToBaseQtyNmrtr;
    OrderItemQtyToBaseQtyDnmntr;
    NetPriceQuantity;
    IsCompletelyDelivered;
    IsFinallyInvoiced;
    GoodsReceiptIsExpected;
    InvoiceIsExpected;
    IsOrderAcknRqd;
    InvoiceIsGoodsReceiptBased;
    PurchaseContract;
    PurchaseContractItem;
    PurchaseRequisition;
    PurchaseRequisitionItem;
    RequirementTracking;
    SupplierQuotation;
    SupplierQuotationItem;
    EvaldRcptSettlmtIsAllowed;
    UnlimitedOverdeliveryIsAllowed;
    OverdelivTolrtdLmtRatioInPct;
    UnderdelivTolrtdLmtRatioInPct;
    RequisitionerName;
    PlannedDeliveryDurationInDays;
    GoodsReceiptDurationInDays;
    PartialDeliveryIsAllowed;
    ConsumptionPosting;
    ServicePerformer;
    ServicePackage;
    BaseUnit;
    PurchaseOrderItemCategory;
    ProfitCenter;
    OrderPriceUnit;
    ItemVolumeUnit;
    ItemWeightUnit;
    MultipleAcctAssgmtDistribution;
    PartialInvoiceDistribution;
    PricingDateControl;
    IsStatisticalItem;
    PurchasingParentItem;
    GoodsReceiptLatestCreationDate;
    IsReturnsItem;
    PurchasingOrderReason;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsLocation1;
    IncotermsLocation2;
    PriorSupplier;
    InternationalArticleNumber;
    IntrastatServiceCode;
    CommodityCode;
    MaterialFreightGroup;
    DiscountInKindEligibility;
    PurgItemIsBlockedForDelivery;
    SupplierConfirmationControlKey;
    PurgDocOrderAcknNumber;
    PriceIsToBePrinted;
    AccountAssignmentCategory;
    PurchasingInfoRecord;
    NetAmount;
    GrossAmount;
    EffectiveAmount;
    Subtotal1Amount;
    Subtotal2Amount;
    Subtotal3Amount;
    Subtotal4Amount;
    Subtotal5Amount;
    Subtotal6Amount;
    OrderQuantity;
    NetPriceAmount;
    ItemVolume;
    ItemGrossWeight;
    ItemNetWeight;
    OrderPriceUnitToOrderUnitNmrtr;
    OrdPriceUnitToOrderUnitDnmntr;
    GoodsReceiptIsNonValuated;
    IsToBeAcceptedAtOrigin;
    TaxCode;
    TaxJurisdiction;
    TaxCountry;
    TaxDeterminationDate;
    ShippingInstruction;
    NonDeductibleInputTaxAmount;
    StockType;
    ValuationType;
    ValuationCategory;
    ItemIsRejectedBySupplier;
    PurgDocPriceDate;
    PurchasingInfoRecordUpdateCode;
    InventorySpecialStockType;
    DeliveryDocumentType;
    IssuingStorageLocation;
    AllocationTable;
    AllocationTableItem;
    RetailPromotion;
    PurgConfigurableItemNumber;
    PurgDocAggrgdSubitemCategory;
    PurgExternalSortNumber;
    Batch;
    PurchasingItemIsFreeOfCharge;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    ExpectedOverallLimitAmount;
    OverallLimitAmount;
    PurContractForOverallLimit;
    PurContractItemForOverallLimit;
    PurgProdCmplncSupplierStatus;
    PurgProductMarketabilityStatus;
    PurgSafetyDataSheetStatus;
    PurgProdCmplncDngrsGoodsStatus;
    BR_MaterialOrigin;
    BR_MaterialUsage;
    BR_CFOPCategory;
    BR_NCM;
    ConsumptionTaxCtrlCode;
    BR_IsProducedInHouse;
    ProductSeasonYear;
    ProductSeason;
    ProductCollection;
    ProductTheme;
    SeasonCompletenessStatus;
    ShippingGroupRule;
    ShippingGroupNumber;
    ProductCharacteristic1;
    ProductCharacteristic2;
    ProductCharacteristic3;
    PurgDocSubitemCategory;
    DiversionStatus;
    ReferenceDocumentNumber;
    ReferenceDocumentItem;
    PurchaseOrderReferenceType;
    RefDocSchdLnNmbrForTrcblyInPO;
    ItemHasValueAddedService;
    ValAddedSrvcParentItmNumber;
    StockSegment;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type17 : String enum {
    _ = '*';
    _DeliveryAddress;
    _POItemValueAddedService;
    _PurchaseOrder;
    _PurchaseOrderInvoicingPlan;
    _PurchaseOrderItemNote;
    _PurchaseOrderItemReturn;
    _PurchaseOrderScheduleLineTP;
    _PurOrdAccountAssignment;
    _PurOrdPricingElement;
  };

  @assert.range : true
  type anonymous.type18 : String enum {
    PurchaseOrder;
    PurchaseOrder_desc = 'PurchaseOrder desc';
    PurchaseOrderItem;
    PurchaseOrderItem_desc = 'PurchaseOrderItem desc';
    ScheduleLine;
    ScheduleLine_desc = 'ScheduleLine desc';
    ReservationItem;
    ReservationItem_desc = 'ReservationItem desc';
    RecordType;
    RecordType_desc = 'RecordType desc';
    Material;
    Material_desc = 'Material desc';
    IsMaterialProvision;
    IsMaterialProvision_desc = 'IsMaterialProvision desc';
    MaterialProvisionType;
    MaterialProvisionType_desc = 'MaterialProvisionType desc';
    MaterialQtyToBaseQtyNmrtr;
    MaterialQtyToBaseQtyNmrtr_desc = 'MaterialQtyToBaseQtyNmrtr desc';
    MaterialQtyToBaseQtyDnmntr;
    MaterialQtyToBaseQtyDnmntr_desc = 'MaterialQtyToBaseQtyDnmntr desc';
    MaterialRevisionLevel;
    MaterialRevisionLevel_desc = 'MaterialRevisionLevel desc';
    MaterialCompIsVariableSized;
    MaterialCompIsVariableSized_desc = 'MaterialCompIsVariableSized desc';
    MaterialComponentIsPhantomItem;
    MaterialComponentIsPhantomItem_desc = 'MaterialComponentIsPhantomItem desc';
    Reservation;
    Reservation_desc = 'Reservation desc';
    RequiredQuantity;
    RequiredQuantity_desc = 'RequiredQuantity desc';
    RequirementDate;
    RequirementDate_desc = 'RequirementDate desc';
    RequirementTime;
    RequirementTime_desc = 'RequirementTime desc';
    ReservationIsFinallyIssued;
    ReservationIsFinallyIssued_desc = 'ReservationIsFinallyIssued desc';
    BaseUnit;
    BaseUnit_desc = 'BaseUnit desc';
    QuantityInEntryUnit;
    QuantityInEntryUnit_desc = 'QuantityInEntryUnit desc';
    EntryUnit;
    EntryUnit_desc = 'EntryUnit desc';
    VariableSizeItemQuantity;
    VariableSizeItemQuantity_desc = 'VariableSizeItemQuantity desc';
    VariableSizeItemUnit;
    VariableSizeItemUnit_desc = 'VariableSizeItemUnit desc';
    VariableSizeComponentUnit;
    VariableSizeComponentUnit_desc = 'VariableSizeComponentUnit desc';
    VariableSizeComponentQuantity;
    VariableSizeComponentQuantity_desc = 'VariableSizeComponentQuantity desc';
    UnitOfMeasureForSize1To3;
    UnitOfMeasureForSize1To3_desc = 'UnitOfMeasureForSize1To3 desc';
    Size1;
    Size1_desc = 'Size1 desc';
    Size2;
    Size2_desc = 'Size2 desc';
    Size3;
    Size3_desc = 'Size3 desc';
    Plant;
    Plant_desc = 'Plant desc';
    LatestRequirementDate;
    LatestRequirementDate_desc = 'LatestRequirementDate desc';
    OrderLevelValue;
    OrderLevelValue_desc = 'OrderLevelValue desc';
    OrderPathValue;
    OrderPathValue_desc = 'OrderPathValue desc';
    BillOfMaterialItemNumber;
    BillOfMaterialItemNumber_desc = 'BillOfMaterialItemNumber desc';
    MatlCompFreeDefinedAttribute;
    MatlCompFreeDefinedAttribute_desc = 'MatlCompFreeDefinedAttribute desc';
    BOMItemCategory;
    BOMItemCategory_desc = 'BOMItemCategory desc';
    IsBulkMaterialComponent;
    IsBulkMaterialComponent_desc = 'IsBulkMaterialComponent desc';
    AccountAssignmentCategory;
    AccountAssignmentCategory_desc = 'AccountAssignmentCategory desc';
    InventorySpecialStockType;
    InventorySpecialStockType_desc = 'InventorySpecialStockType desc';
    ConsumptionPosting;
    ConsumptionPosting_desc = 'ConsumptionPosting desc';
    InventorySpecialStockValnType;
    InventorySpecialStockValnType_desc = 'InventorySpecialStockValnType desc';
    DebitCreditCode;
    DebitCreditCode_desc = 'DebitCreditCode desc';
    WithdrawnQuantity;
    WithdrawnQuantity_desc = 'WithdrawnQuantity desc';
    QuantityIsFixed;
    QuantityIsFixed_desc = 'QuantityIsFixed desc';
    ComponentScrapInPercent;
    ComponentScrapInPercent_desc = 'ComponentScrapInPercent desc';
    OperationScrapInPercent;
    OperationScrapInPercent_desc = 'OperationScrapInPercent desc';
    IsNetScrap;
    IsNetScrap_desc = 'IsNetScrap desc';
    LeadTimeOffset;
    LeadTimeOffset_desc = 'LeadTimeOffset desc';
    QuantityDistributionKey;
    QuantityDistributionKey_desc = 'QuantityDistributionKey desc';
    FormulaKey;
    FormulaKey_desc = 'FormulaKey desc';
    StorageLocation;
    StorageLocation_desc = 'StorageLocation desc';
    ProductionSupplyArea;
    ProductionSupplyArea_desc = 'ProductionSupplyArea desc';
    Batch;
    Batch_desc = 'Batch desc';
    BOMItemDescription;
    BOMItemDescription_desc = 'BOMItemDescription desc';
    BOMItemText2;
    BOMItemText2_desc = 'BOMItemText2 desc';
    ChangeNumber;
    ChangeNumber_desc = 'ChangeNumber desc';
    RequirementSegment;
    RequirementSegment_desc = 'RequirementSegment desc';
    SAP__Messages;
    SAP__Messages_desc = 'SAP__Messages desc';
  };

  @assert.range : true
  type anonymous.type19 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    ScheduleLine;
    ReservationItem;
    RecordType;
    Material;
    IsMaterialProvision;
    MaterialProvisionType;
    MaterialQtyToBaseQtyNmrtr;
    MaterialQtyToBaseQtyDnmntr;
    MaterialRevisionLevel;
    MaterialCompIsVariableSized;
    MaterialComponentIsPhantomItem;
    Reservation;
    RequiredQuantity;
    RequirementDate;
    RequirementTime;
    ReservationIsFinallyIssued;
    BaseUnit;
    QuantityInEntryUnit;
    EntryUnit;
    VariableSizeItemQuantity;
    VariableSizeItemUnit;
    VariableSizeComponentUnit;
    VariableSizeComponentQuantity;
    UnitOfMeasureForSize1To3;
    Size1;
    Size2;
    Size3;
    Plant;
    LatestRequirementDate;
    OrderLevelValue;
    OrderPathValue;
    BillOfMaterialItemNumber;
    MatlCompFreeDefinedAttribute;
    BOMItemCategory;
    IsBulkMaterialComponent;
    AccountAssignmentCategory;
    InventorySpecialStockType;
    ConsumptionPosting;
    InventorySpecialStockValnType;
    DebitCreditCode;
    WithdrawnQuantity;
    QuantityIsFixed;
    ComponentScrapInPercent;
    OperationScrapInPercent;
    IsNetScrap;
    LeadTimeOffset;
    QuantityDistributionKey;
    FormulaKey;
    StorageLocation;
    ProductionSupplyArea;
    Batch;
    BOMItemDescription;
    BOMItemText2;
    ChangeNumber;
    RequirementSegment;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type20 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItem;
    _ScheduleLine;
  };

  @assert.range : true
  type anonymous.type21 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    ScheduleLine;
    ReservationItem;
    RecordType;
    Material;
    IsMaterialProvision;
    MaterialProvisionType;
    MaterialQtyToBaseQtyNmrtr;
    MaterialQtyToBaseQtyDnmntr;
    MaterialRevisionLevel;
    MaterialCompIsVariableSized;
    MaterialComponentIsPhantomItem;
    Reservation;
    RequiredQuantity;
    RequirementDate;
    RequirementTime;
    ReservationIsFinallyIssued;
    BaseUnit;
    QuantityInEntryUnit;
    EntryUnit;
    VariableSizeItemQuantity;
    VariableSizeItemUnit;
    VariableSizeComponentUnit;
    VariableSizeComponentQuantity;
    UnitOfMeasureForSize1To3;
    Size1;
    Size2;
    Size3;
    Plant;
    LatestRequirementDate;
    OrderLevelValue;
    OrderPathValue;
    BillOfMaterialItemNumber;
    MatlCompFreeDefinedAttribute;
    BOMItemCategory;
    IsBulkMaterialComponent;
    AccountAssignmentCategory;
    InventorySpecialStockType;
    ConsumptionPosting;
    InventorySpecialStockValnType;
    DebitCreditCode;
    WithdrawnQuantity;
    QuantityIsFixed;
    ComponentScrapInPercent;
    OperationScrapInPercent;
    IsNetScrap;
    LeadTimeOffset;
    QuantityDistributionKey;
    FormulaKey;
    StorageLocation;
    ProductionSupplyArea;
    Batch;
    BOMItemDescription;
    BOMItemText2;
    ChangeNumber;
    RequirementSegment;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type22 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItem;
    _ScheduleLine;
  };

  @assert.range : true
  type anonymous.type23 : String enum {
    PurchaseOrder;
    PurchaseOrderType;
    PurchaseOrderSubtype;
    PurchasingDocumentOrigin;
    PurchasingDocumentProcessCode;
    CreatedByUser;
    CreationDate;
    PurchaseOrderDate;
    LastChangeDateTime;
    ValidityStartDate;
    ValidityEndDate;
    Language;
    PurchaseOrderDeletionCode;
    ReleaseIsNotCompleted;
    PurchasingCompletenessStatus;
    PurchasingProcessingStatus;
    PurgReleaseSequenceStatus;
    ReleaseCode;
    PurchasingReleaseStrategy;
    PurgReasonForDocCancellation;
    CompanyCode;
    PurchasingOrganization;
    PurchasingGroup;
    Supplier;
    ManualSupplierAddressID;
    SupplierAddressID;
    SupplierRespSalesPersonName;
    SupplierPhoneNumber;
    SupplyingSupplier;
    SupplyingPlant;
    InvoicingParty;
    Customer;
    PurchaseContract;
    SupplierQuotationExternalID;
    QuotationSubmissionDate;
    ItemNumberIntervalForSubItems;
    PaymentTerms;
    CashDiscount1Days;
    CashDiscount2Days;
    NetPaymentDays;
    CashDiscount1Percent;
    CashDiscount2Percent;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsVersion;
    IncotermsLocation1;
    IncotermsLocation2;
    IsIntrastatReportingRelevant;
    IsIntrastatReportingExcluded;
    CorrespncExternalReference;
    CorrespncInternalReference;
    PricingDocument;
    PricingProcedure;
    DocumentCurrency;
    ExchangeRate;
    ExchangeRateIsFixed;
    TaxReturnCountry;
    VATRegistrationCountry;
    PurgAggrgdProdCmplncSuplrSts;
    PurgAggrgdProdMarketabilitySts;
    PurgAggrgdSftyDataSheetStatus;
    PurgProdCmplncTotDngrsGoodsSts;
    PurchasingCollectiveNumber;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type24 : String enum {
    _ = '*';
    _PurchaseOrderItem;
    _PurchaseOrderNote;
    _PurchaseOrderPartner;
    _SupplierAddress;
  };

  @assert.range : true
  type anonymous.type25 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    PurchaseOrderCategory;
    DocumentCurrency;
    PurchasingDocumentDeletionCode;
    MaterialGroup;
    Material;
    MaterialType;
    SupplierMaterialNumber;
    SupplierSubrange;
    ManufacturerPartNmbr;
    Manufacturer;
    ManufacturerMaterial;
    PurchaseOrderItemText;
    ProductTypeCode;
    CompanyCode;
    Plant;
    ManualDeliveryAddressID;
    ReferenceDeliveryAddressID;
    Customer;
    Subcontractor;
    SupplierIsSubcontractor;
    CrossPlantConfigurableProduct;
    ArticleCategory;
    PlndOrderReplnmtElmntType;
    ProductPurchasePointsQtyUnit;
    ProductPurchasePointsQty;
    StorageLocation;
    PurchaseOrderQuantityUnit;
    OrderItemQtyToBaseQtyNmrtr;
    OrderItemQtyToBaseQtyDnmntr;
    NetPriceQuantity;
    IsCompletelyDelivered;
    IsFinallyInvoiced;
    GoodsReceiptIsExpected;
    InvoiceIsExpected;
    IsOrderAcknRqd;
    InvoiceIsGoodsReceiptBased;
    PurchaseContract;
    PurchaseContractItem;
    PurchaseRequisition;
    PurchaseRequisitionItem;
    RequirementTracking;
    SupplierQuotation;
    SupplierQuotationItem;
    EvaldRcptSettlmtIsAllowed;
    UnlimitedOverdeliveryIsAllowed;
    OverdelivTolrtdLmtRatioInPct;
    UnderdelivTolrtdLmtRatioInPct;
    RequisitionerName;
    PlannedDeliveryDurationInDays;
    GoodsReceiptDurationInDays;
    PartialDeliveryIsAllowed;
    ConsumptionPosting;
    ServicePerformer;
    ServicePackage;
    BaseUnit;
    PurchaseOrderItemCategory;
    ProfitCenter;
    OrderPriceUnit;
    ItemVolumeUnit;
    ItemWeightUnit;
    MultipleAcctAssgmtDistribution;
    PartialInvoiceDistribution;
    PricingDateControl;
    IsStatisticalItem;
    PurchasingParentItem;
    GoodsReceiptLatestCreationDate;
    IsReturnsItem;
    PurchasingOrderReason;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsLocation1;
    IncotermsLocation2;
    PriorSupplier;
    InternationalArticleNumber;
    IntrastatServiceCode;
    CommodityCode;
    MaterialFreightGroup;
    DiscountInKindEligibility;
    PurgItemIsBlockedForDelivery;
    SupplierConfirmationControlKey;
    PurgDocOrderAcknNumber;
    PriceIsToBePrinted;
    AccountAssignmentCategory;
    PurchasingInfoRecord;
    NetAmount;
    GrossAmount;
    EffectiveAmount;
    Subtotal1Amount;
    Subtotal2Amount;
    Subtotal3Amount;
    Subtotal4Amount;
    Subtotal5Amount;
    Subtotal6Amount;
    OrderQuantity;
    NetPriceAmount;
    ItemVolume;
    ItemGrossWeight;
    ItemNetWeight;
    OrderPriceUnitToOrderUnitNmrtr;
    OrdPriceUnitToOrderUnitDnmntr;
    GoodsReceiptIsNonValuated;
    IsToBeAcceptedAtOrigin;
    TaxCode;
    TaxJurisdiction;
    TaxCountry;
    TaxDeterminationDate;
    ShippingInstruction;
    NonDeductibleInputTaxAmount;
    StockType;
    ValuationType;
    ValuationCategory;
    ItemIsRejectedBySupplier;
    PurgDocPriceDate;
    PurchasingInfoRecordUpdateCode;
    InventorySpecialStockType;
    DeliveryDocumentType;
    IssuingStorageLocation;
    AllocationTable;
    AllocationTableItem;
    RetailPromotion;
    PurgConfigurableItemNumber;
    PurgDocAggrgdSubitemCategory;
    PurgExternalSortNumber;
    Batch;
    PurchasingItemIsFreeOfCharge;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    ExpectedOverallLimitAmount;
    OverallLimitAmount;
    PurContractForOverallLimit;
    PurContractItemForOverallLimit;
    PurgProdCmplncSupplierStatus;
    PurgProductMarketabilityStatus;
    PurgSafetyDataSheetStatus;
    PurgProdCmplncDngrsGoodsStatus;
    BR_MaterialOrigin;
    BR_MaterialUsage;
    BR_CFOPCategory;
    BR_NCM;
    ConsumptionTaxCtrlCode;
    BR_IsProducedInHouse;
    ProductSeasonYear;
    ProductSeason;
    ProductCollection;
    ProductTheme;
    SeasonCompletenessStatus;
    ShippingGroupRule;
    ShippingGroupNumber;
    ProductCharacteristic1;
    ProductCharacteristic2;
    ProductCharacteristic3;
    PurgDocSubitemCategory;
    DiversionStatus;
    ReferenceDocumentNumber;
    ReferenceDocumentItem;
    PurchaseOrderReferenceType;
    RefDocSchdLnNmbrForTrcblyInPO;
    ItemHasValueAddedService;
    ValAddedSrvcParentItmNumber;
    StockSegment;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type26 : String enum {
    _ = '*';
    _DeliveryAddress;
    _POItemValueAddedService;
    _PurchaseOrder;
    _PurchaseOrderInvoicingPlan;
    _PurchaseOrderItemNote;
    _PurchaseOrderItemReturn;
    _PurchaseOrderScheduleLineTP;
    _PurOrdAccountAssignment;
    _PurOrdPricingElement;
  };

  @assert.range : true
  type anonymous.type27 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    ScheduleLine;
    ScheduleLineDeliveryDate;
    SchedLineStscDeliveryDate;
    PerformancePeriodStartDate;
    PerformancePeriodEndDate;
    ScheduleLineDeliveryTime;
    Batch;
    BatchBySupplier;
    ScheduleLineOrderQuantity;
    OpenPurchaseOrderQuantity;
    PurchaseOrderQuantityUnit;
    Currency;
    PurchaseRequisition;
    PurchaseRequisitionItem;
    DelivDateCategory;
    ScheduleLineOrderDate;
    ProductAvailabilityDate;
    LoadingDate;
    LoadingTime;
    TransportationPlanningDate;
    TransportationPlanningTime;
    GoodsIssueDate;
    GoodsIssueTime;
    RouteSchedule;
    ProductAvailabilityTime;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type28 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItem;
    _SubcontractingComponent;
  };

  @assert.range : true
  type anonymous.type29 : String enum {
    PurchaseOrder;
    PurchaseOrder_desc = 'PurchaseOrder desc';
    PurchaseOrderType;
    PurchaseOrderType_desc = 'PurchaseOrderType desc';
    PurchaseOrderSubtype;
    PurchaseOrderSubtype_desc = 'PurchaseOrderSubtype desc';
    PurchasingDocumentOrigin;
    PurchasingDocumentOrigin_desc = 'PurchasingDocumentOrigin desc';
    PurchasingDocumentProcessCode;
    PurchasingDocumentProcessCode_desc = 'PurchasingDocumentProcessCode desc';
    CreatedByUser;
    CreatedByUser_desc = 'CreatedByUser desc';
    CreationDate;
    CreationDate_desc = 'CreationDate desc';
    PurchaseOrderDate;
    PurchaseOrderDate_desc = 'PurchaseOrderDate desc';
    LastChangeDateTime;
    LastChangeDateTime_desc = 'LastChangeDateTime desc';
    ValidityStartDate;
    ValidityStartDate_desc = 'ValidityStartDate desc';
    ValidityEndDate;
    ValidityEndDate_desc = 'ValidityEndDate desc';
    Language;
    Language_desc = 'Language desc';
    PurchaseOrderDeletionCode;
    PurchaseOrderDeletionCode_desc = 'PurchaseOrderDeletionCode desc';
    ReleaseIsNotCompleted;
    ReleaseIsNotCompleted_desc = 'ReleaseIsNotCompleted desc';
    PurchasingCompletenessStatus;
    PurchasingCompletenessStatus_desc = 'PurchasingCompletenessStatus desc';
    PurchasingProcessingStatus;
    PurchasingProcessingStatus_desc = 'PurchasingProcessingStatus desc';
    PurgReleaseSequenceStatus;
    PurgReleaseSequenceStatus_desc = 'PurgReleaseSequenceStatus desc';
    ReleaseCode;
    ReleaseCode_desc = 'ReleaseCode desc';
    PurchasingReleaseStrategy;
    PurchasingReleaseStrategy_desc = 'PurchasingReleaseStrategy desc';
    PurgReasonForDocCancellation;
    PurgReasonForDocCancellation_desc = 'PurgReasonForDocCancellation desc';
    CompanyCode;
    CompanyCode_desc = 'CompanyCode desc';
    PurchasingOrganization;
    PurchasingOrganization_desc = 'PurchasingOrganization desc';
    PurchasingGroup;
    PurchasingGroup_desc = 'PurchasingGroup desc';
    Supplier;
    Supplier_desc = 'Supplier desc';
    ManualSupplierAddressID;
    ManualSupplierAddressID_desc = 'ManualSupplierAddressID desc';
    SupplierAddressID;
    SupplierAddressID_desc = 'SupplierAddressID desc';
    SupplierRespSalesPersonName;
    SupplierRespSalesPersonName_desc = 'SupplierRespSalesPersonName desc';
    SupplierPhoneNumber;
    SupplierPhoneNumber_desc = 'SupplierPhoneNumber desc';
    SupplyingSupplier;
    SupplyingSupplier_desc = 'SupplyingSupplier desc';
    SupplyingPlant;
    SupplyingPlant_desc = 'SupplyingPlant desc';
    InvoicingParty;
    InvoicingParty_desc = 'InvoicingParty desc';
    Customer;
    Customer_desc = 'Customer desc';
    PurchaseContract;
    PurchaseContract_desc = 'PurchaseContract desc';
    SupplierQuotationExternalID;
    SupplierQuotationExternalID_desc = 'SupplierQuotationExternalID desc';
    QuotationSubmissionDate;
    QuotationSubmissionDate_desc = 'QuotationSubmissionDate desc';
    ItemNumberIntervalForSubItems;
    ItemNumberIntervalForSubItems_desc = 'ItemNumberIntervalForSubItems desc';
    PaymentTerms;
    PaymentTerms_desc = 'PaymentTerms desc';
    CashDiscount1Days;
    CashDiscount1Days_desc = 'CashDiscount1Days desc';
    CashDiscount2Days;
    CashDiscount2Days_desc = 'CashDiscount2Days desc';
    NetPaymentDays;
    NetPaymentDays_desc = 'NetPaymentDays desc';
    CashDiscount1Percent;
    CashDiscount1Percent_desc = 'CashDiscount1Percent desc';
    CashDiscount2Percent;
    CashDiscount2Percent_desc = 'CashDiscount2Percent desc';
    DownPaymentType;
    DownPaymentType_desc = 'DownPaymentType desc';
    DownPaymentPercentageOfTotAmt;
    DownPaymentPercentageOfTotAmt_desc = 'DownPaymentPercentageOfTotAmt desc';
    DownPaymentAmount;
    DownPaymentAmount_desc = 'DownPaymentAmount desc';
    DownPaymentDueDate;
    DownPaymentDueDate_desc = 'DownPaymentDueDate desc';
    IncotermsClassification;
    IncotermsClassification_desc = 'IncotermsClassification desc';
    IncotermsTransferLocation;
    IncotermsTransferLocation_desc = 'IncotermsTransferLocation desc';
    IncotermsVersion;
    IncotermsVersion_desc = 'IncotermsVersion desc';
    IncotermsLocation1;
    IncotermsLocation1_desc = 'IncotermsLocation1 desc';
    IncotermsLocation2;
    IncotermsLocation2_desc = 'IncotermsLocation2 desc';
    IsIntrastatReportingRelevant;
    IsIntrastatReportingRelevant_desc = 'IsIntrastatReportingRelevant desc';
    IsIntrastatReportingExcluded;
    IsIntrastatReportingExcluded_desc = 'IsIntrastatReportingExcluded desc';
    CorrespncExternalReference;
    CorrespncExternalReference_desc = 'CorrespncExternalReference desc';
    CorrespncInternalReference;
    CorrespncInternalReference_desc = 'CorrespncInternalReference desc';
    PricingDocument;
    PricingDocument_desc = 'PricingDocument desc';
    PricingProcedure;
    PricingProcedure_desc = 'PricingProcedure desc';
    DocumentCurrency;
    DocumentCurrency_desc = 'DocumentCurrency desc';
    ExchangeRate;
    ExchangeRate_desc = 'ExchangeRate desc';
    ExchangeRateIsFixed;
    ExchangeRateIsFixed_desc = 'ExchangeRateIsFixed desc';
    TaxReturnCountry;
    TaxReturnCountry_desc = 'TaxReturnCountry desc';
    VATRegistrationCountry;
    VATRegistrationCountry_desc = 'VATRegistrationCountry desc';
    PurgAggrgdProdCmplncSuplrSts;
    PurgAggrgdProdCmplncSuplrSts_desc = 'PurgAggrgdProdCmplncSuplrSts desc';
    PurgAggrgdProdMarketabilitySts;
    PurgAggrgdProdMarketabilitySts_desc = 'PurgAggrgdProdMarketabilitySts desc';
    PurgAggrgdSftyDataSheetStatus;
    PurgAggrgdSftyDataSheetStatus_desc = 'PurgAggrgdSftyDataSheetStatus desc';
    PurgProdCmplncTotDngrsGoodsSts;
    PurgProdCmplncTotDngrsGoodsSts_desc = 'PurgProdCmplncTotDngrsGoodsSts desc';
    PurchasingCollectiveNumber;
    PurchasingCollectiveNumber_desc = 'PurchasingCollectiveNumber desc';
    SAP__Messages;
    SAP__Messages_desc = 'SAP__Messages desc';
  };

  @assert.range : true
  type anonymous.type30 : String enum {
    PurchaseOrder;
    PurchaseOrderType;
    PurchaseOrderSubtype;
    PurchasingDocumentOrigin;
    PurchasingDocumentProcessCode;
    CreatedByUser;
    CreationDate;
    PurchaseOrderDate;
    LastChangeDateTime;
    ValidityStartDate;
    ValidityEndDate;
    Language;
    PurchaseOrderDeletionCode;
    ReleaseIsNotCompleted;
    PurchasingCompletenessStatus;
    PurchasingProcessingStatus;
    PurgReleaseSequenceStatus;
    ReleaseCode;
    PurchasingReleaseStrategy;
    PurgReasonForDocCancellation;
    CompanyCode;
    PurchasingOrganization;
    PurchasingGroup;
    Supplier;
    ManualSupplierAddressID;
    SupplierAddressID;
    SupplierRespSalesPersonName;
    SupplierPhoneNumber;
    SupplyingSupplier;
    SupplyingPlant;
    InvoicingParty;
    Customer;
    PurchaseContract;
    SupplierQuotationExternalID;
    QuotationSubmissionDate;
    ItemNumberIntervalForSubItems;
    PaymentTerms;
    CashDiscount1Days;
    CashDiscount2Days;
    NetPaymentDays;
    CashDiscount1Percent;
    CashDiscount2Percent;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsVersion;
    IncotermsLocation1;
    IncotermsLocation2;
    IsIntrastatReportingRelevant;
    IsIntrastatReportingExcluded;
    CorrespncExternalReference;
    CorrespncInternalReference;
    PricingDocument;
    PricingProcedure;
    DocumentCurrency;
    ExchangeRate;
    ExchangeRateIsFixed;
    TaxReturnCountry;
    VATRegistrationCountry;
    PurgAggrgdProdCmplncSuplrSts;
    PurgAggrgdProdMarketabilitySts;
    PurgAggrgdSftyDataSheetStatus;
    PurgProdCmplncTotDngrsGoodsSts;
    PurchasingCollectiveNumber;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type31 : String enum {
    _ = '*';
    _PurchaseOrderItem;
    _PurchaseOrderNote;
    _PurchaseOrderPartner;
    _SupplierAddress;
  };

  @assert.range : true
  type anonymous.type32 : String enum {
    PurchaseOrder;
    PurchaseOrderType;
    PurchaseOrderSubtype;
    PurchasingDocumentOrigin;
    PurchasingDocumentProcessCode;
    CreatedByUser;
    CreationDate;
    PurchaseOrderDate;
    LastChangeDateTime;
    ValidityStartDate;
    ValidityEndDate;
    Language;
    PurchaseOrderDeletionCode;
    ReleaseIsNotCompleted;
    PurchasingCompletenessStatus;
    PurchasingProcessingStatus;
    PurgReleaseSequenceStatus;
    ReleaseCode;
    PurchasingReleaseStrategy;
    PurgReasonForDocCancellation;
    CompanyCode;
    PurchasingOrganization;
    PurchasingGroup;
    Supplier;
    ManualSupplierAddressID;
    SupplierAddressID;
    SupplierRespSalesPersonName;
    SupplierPhoneNumber;
    SupplyingSupplier;
    SupplyingPlant;
    InvoicingParty;
    Customer;
    PurchaseContract;
    SupplierQuotationExternalID;
    QuotationSubmissionDate;
    ItemNumberIntervalForSubItems;
    PaymentTerms;
    CashDiscount1Days;
    CashDiscount2Days;
    NetPaymentDays;
    CashDiscount1Percent;
    CashDiscount2Percent;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsVersion;
    IncotermsLocation1;
    IncotermsLocation2;
    IsIntrastatReportingRelevant;
    IsIntrastatReportingExcluded;
    CorrespncExternalReference;
    CorrespncInternalReference;
    PricingDocument;
    PricingProcedure;
    DocumentCurrency;
    ExchangeRate;
    ExchangeRateIsFixed;
    TaxReturnCountry;
    VATRegistrationCountry;
    PurgAggrgdProdCmplncSuplrSts;
    PurgAggrgdProdMarketabilitySts;
    PurgAggrgdSftyDataSheetStatus;
    PurgProdCmplncTotDngrsGoodsSts;
    PurchasingCollectiveNumber;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type33 : String enum {
    _ = '*';
    _PurchaseOrderItem;
    _PurchaseOrderNote;
    _PurchaseOrderPartner;
    _SupplierAddress;
  };

  @assert.range : true
  type anonymous.type34 : String enum {
    PurchaseOrder;
    PurchaseOrder_desc = 'PurchaseOrder desc';
    PurchaseOrderItem;
    PurchaseOrderItem_desc = 'PurchaseOrderItem desc';
    PurchaseOrderCategory;
    PurchaseOrderCategory_desc = 'PurchaseOrderCategory desc';
    DocumentCurrency;
    DocumentCurrency_desc = 'DocumentCurrency desc';
    PurchasingDocumentDeletionCode;
    PurchasingDocumentDeletionCode_desc = 'PurchasingDocumentDeletionCode desc';
    MaterialGroup;
    MaterialGroup_desc = 'MaterialGroup desc';
    Material;
    Material_desc = 'Material desc';
    MaterialType;
    MaterialType_desc = 'MaterialType desc';
    SupplierMaterialNumber;
    SupplierMaterialNumber_desc = 'SupplierMaterialNumber desc';
    SupplierSubrange;
    SupplierSubrange_desc = 'SupplierSubrange desc';
    ManufacturerPartNmbr;
    ManufacturerPartNmbr_desc = 'ManufacturerPartNmbr desc';
    Manufacturer;
    Manufacturer_desc = 'Manufacturer desc';
    ManufacturerMaterial;
    ManufacturerMaterial_desc = 'ManufacturerMaterial desc';
    PurchaseOrderItemText;
    PurchaseOrderItemText_desc = 'PurchaseOrderItemText desc';
    ProductTypeCode;
    ProductTypeCode_desc = 'ProductTypeCode desc';
    CompanyCode;
    CompanyCode_desc = 'CompanyCode desc';
    Plant;
    Plant_desc = 'Plant desc';
    ManualDeliveryAddressID;
    ManualDeliveryAddressID_desc = 'ManualDeliveryAddressID desc';
    ReferenceDeliveryAddressID;
    ReferenceDeliveryAddressID_desc = 'ReferenceDeliveryAddressID desc';
    Customer;
    Customer_desc = 'Customer desc';
    Subcontractor;
    Subcontractor_desc = 'Subcontractor desc';
    SupplierIsSubcontractor;
    SupplierIsSubcontractor_desc = 'SupplierIsSubcontractor desc';
    CrossPlantConfigurableProduct;
    CrossPlantConfigurableProduct_desc = 'CrossPlantConfigurableProduct desc';
    ArticleCategory;
    ArticleCategory_desc = 'ArticleCategory desc';
    PlndOrderReplnmtElmntType;
    PlndOrderReplnmtElmntType_desc = 'PlndOrderReplnmtElmntType desc';
    ProductPurchasePointsQtyUnit;
    ProductPurchasePointsQtyUnit_desc = 'ProductPurchasePointsQtyUnit desc';
    ProductPurchasePointsQty;
    ProductPurchasePointsQty_desc = 'ProductPurchasePointsQty desc';
    StorageLocation;
    StorageLocation_desc = 'StorageLocation desc';
    PurchaseOrderQuantityUnit;
    PurchaseOrderQuantityUnit_desc = 'PurchaseOrderQuantityUnit desc';
    OrderItemQtyToBaseQtyNmrtr;
    OrderItemQtyToBaseQtyNmrtr_desc = 'OrderItemQtyToBaseQtyNmrtr desc';
    OrderItemQtyToBaseQtyDnmntr;
    OrderItemQtyToBaseQtyDnmntr_desc = 'OrderItemQtyToBaseQtyDnmntr desc';
    NetPriceQuantity;
    NetPriceQuantity_desc = 'NetPriceQuantity desc';
    IsCompletelyDelivered;
    IsCompletelyDelivered_desc = 'IsCompletelyDelivered desc';
    IsFinallyInvoiced;
    IsFinallyInvoiced_desc = 'IsFinallyInvoiced desc';
    GoodsReceiptIsExpected;
    GoodsReceiptIsExpected_desc = 'GoodsReceiptIsExpected desc';
    InvoiceIsExpected;
    InvoiceIsExpected_desc = 'InvoiceIsExpected desc';
    IsOrderAcknRqd;
    IsOrderAcknRqd_desc = 'IsOrderAcknRqd desc';
    InvoiceIsGoodsReceiptBased;
    InvoiceIsGoodsReceiptBased_desc = 'InvoiceIsGoodsReceiptBased desc';
    PurchaseContract;
    PurchaseContract_desc = 'PurchaseContract desc';
    PurchaseContractItem;
    PurchaseContractItem_desc = 'PurchaseContractItem desc';
    PurchaseRequisition;
    PurchaseRequisition_desc = 'PurchaseRequisition desc';
    PurchaseRequisitionItem;
    PurchaseRequisitionItem_desc = 'PurchaseRequisitionItem desc';
    RequirementTracking;
    RequirementTracking_desc = 'RequirementTracking desc';
    SupplierQuotation;
    SupplierQuotation_desc = 'SupplierQuotation desc';
    SupplierQuotationItem;
    SupplierQuotationItem_desc = 'SupplierQuotationItem desc';
    EvaldRcptSettlmtIsAllowed;
    EvaldRcptSettlmtIsAllowed_desc = 'EvaldRcptSettlmtIsAllowed desc';
    UnlimitedOverdeliveryIsAllowed;
    UnlimitedOverdeliveryIsAllowed_desc = 'UnlimitedOverdeliveryIsAllowed desc';
    OverdelivTolrtdLmtRatioInPct;
    OverdelivTolrtdLmtRatioInPct_desc = 'OverdelivTolrtdLmtRatioInPct desc';
    UnderdelivTolrtdLmtRatioInPct;
    UnderdelivTolrtdLmtRatioInPct_desc = 'UnderdelivTolrtdLmtRatioInPct desc';
    RequisitionerName;
    RequisitionerName_desc = 'RequisitionerName desc';
    PlannedDeliveryDurationInDays;
    PlannedDeliveryDurationInDays_desc = 'PlannedDeliveryDurationInDays desc';
    GoodsReceiptDurationInDays;
    GoodsReceiptDurationInDays_desc = 'GoodsReceiptDurationInDays desc';
    PartialDeliveryIsAllowed;
    PartialDeliveryIsAllowed_desc = 'PartialDeliveryIsAllowed desc';
    ConsumptionPosting;
    ConsumptionPosting_desc = 'ConsumptionPosting desc';
    ServicePerformer;
    ServicePerformer_desc = 'ServicePerformer desc';
    ServicePackage;
    ServicePackage_desc = 'ServicePackage desc';
    BaseUnit;
    BaseUnit_desc = 'BaseUnit desc';
    PurchaseOrderItemCategory;
    PurchaseOrderItemCategory_desc = 'PurchaseOrderItemCategory desc';
    ProfitCenter;
    ProfitCenter_desc = 'ProfitCenter desc';
    OrderPriceUnit;
    OrderPriceUnit_desc = 'OrderPriceUnit desc';
    ItemVolumeUnit;
    ItemVolumeUnit_desc = 'ItemVolumeUnit desc';
    ItemWeightUnit;
    ItemWeightUnit_desc = 'ItemWeightUnit desc';
    MultipleAcctAssgmtDistribution;
    MultipleAcctAssgmtDistribution_desc = 'MultipleAcctAssgmtDistribution desc';
    PartialInvoiceDistribution;
    PartialInvoiceDistribution_desc = 'PartialInvoiceDistribution desc';
    PricingDateControl;
    PricingDateControl_desc = 'PricingDateControl desc';
    IsStatisticalItem;
    IsStatisticalItem_desc = 'IsStatisticalItem desc';
    PurchasingParentItem;
    PurchasingParentItem_desc = 'PurchasingParentItem desc';
    GoodsReceiptLatestCreationDate;
    GoodsReceiptLatestCreationDate_desc = 'GoodsReceiptLatestCreationDate desc';
    IsReturnsItem;
    IsReturnsItem_desc = 'IsReturnsItem desc';
    PurchasingOrderReason;
    PurchasingOrderReason_desc = 'PurchasingOrderReason desc';
    IncotermsClassification;
    IncotermsClassification_desc = 'IncotermsClassification desc';
    IncotermsTransferLocation;
    IncotermsTransferLocation_desc = 'IncotermsTransferLocation desc';
    IncotermsLocation1;
    IncotermsLocation1_desc = 'IncotermsLocation1 desc';
    IncotermsLocation2;
    IncotermsLocation2_desc = 'IncotermsLocation2 desc';
    PriorSupplier;
    PriorSupplier_desc = 'PriorSupplier desc';
    InternationalArticleNumber;
    InternationalArticleNumber_desc = 'InternationalArticleNumber desc';
    IntrastatServiceCode;
    IntrastatServiceCode_desc = 'IntrastatServiceCode desc';
    CommodityCode;
    CommodityCode_desc = 'CommodityCode desc';
    MaterialFreightGroup;
    MaterialFreightGroup_desc = 'MaterialFreightGroup desc';
    DiscountInKindEligibility;
    DiscountInKindEligibility_desc = 'DiscountInKindEligibility desc';
    PurgItemIsBlockedForDelivery;
    PurgItemIsBlockedForDelivery_desc = 'PurgItemIsBlockedForDelivery desc';
    SupplierConfirmationControlKey;
    SupplierConfirmationControlKey_desc = 'SupplierConfirmationControlKey desc';
    PurgDocOrderAcknNumber;
    PurgDocOrderAcknNumber_desc = 'PurgDocOrderAcknNumber desc';
    PriceIsToBePrinted;
    PriceIsToBePrinted_desc = 'PriceIsToBePrinted desc';
    AccountAssignmentCategory;
    AccountAssignmentCategory_desc = 'AccountAssignmentCategory desc';
    PurchasingInfoRecord;
    PurchasingInfoRecord_desc = 'PurchasingInfoRecord desc';
    NetAmount;
    NetAmount_desc = 'NetAmount desc';
    GrossAmount;
    GrossAmount_desc = 'GrossAmount desc';
    EffectiveAmount;
    EffectiveAmount_desc = 'EffectiveAmount desc';
    Subtotal1Amount;
    Subtotal1Amount_desc = 'Subtotal1Amount desc';
    Subtotal2Amount;
    Subtotal2Amount_desc = 'Subtotal2Amount desc';
    Subtotal3Amount;
    Subtotal3Amount_desc = 'Subtotal3Amount desc';
    Subtotal4Amount;
    Subtotal4Amount_desc = 'Subtotal4Amount desc';
    Subtotal5Amount;
    Subtotal5Amount_desc = 'Subtotal5Amount desc';
    Subtotal6Amount;
    Subtotal6Amount_desc = 'Subtotal6Amount desc';
    OrderQuantity;
    OrderQuantity_desc = 'OrderQuantity desc';
    NetPriceAmount;
    NetPriceAmount_desc = 'NetPriceAmount desc';
    ItemVolume;
    ItemVolume_desc = 'ItemVolume desc';
    ItemGrossWeight;
    ItemGrossWeight_desc = 'ItemGrossWeight desc';
    ItemNetWeight;
    ItemNetWeight_desc = 'ItemNetWeight desc';
    OrderPriceUnitToOrderUnitNmrtr;
    OrderPriceUnitToOrderUnitNmrtr_desc = 'OrderPriceUnitToOrderUnitNmrtr desc';
    OrdPriceUnitToOrderUnitDnmntr;
    OrdPriceUnitToOrderUnitDnmntr_desc = 'OrdPriceUnitToOrderUnitDnmntr desc';
    GoodsReceiptIsNonValuated;
    GoodsReceiptIsNonValuated_desc = 'GoodsReceiptIsNonValuated desc';
    IsToBeAcceptedAtOrigin;
    IsToBeAcceptedAtOrigin_desc = 'IsToBeAcceptedAtOrigin desc';
    TaxCode;
    TaxCode_desc = 'TaxCode desc';
    TaxJurisdiction;
    TaxJurisdiction_desc = 'TaxJurisdiction desc';
    TaxCountry;
    TaxCountry_desc = 'TaxCountry desc';
    TaxDeterminationDate;
    TaxDeterminationDate_desc = 'TaxDeterminationDate desc';
    ShippingInstruction;
    ShippingInstruction_desc = 'ShippingInstruction desc';
    NonDeductibleInputTaxAmount;
    NonDeductibleInputTaxAmount_desc = 'NonDeductibleInputTaxAmount desc';
    StockType;
    StockType_desc = 'StockType desc';
    ValuationType;
    ValuationType_desc = 'ValuationType desc';
    ValuationCategory;
    ValuationCategory_desc = 'ValuationCategory desc';
    ItemIsRejectedBySupplier;
    ItemIsRejectedBySupplier_desc = 'ItemIsRejectedBySupplier desc';
    PurgDocPriceDate;
    PurgDocPriceDate_desc = 'PurgDocPriceDate desc';
    PurchasingInfoRecordUpdateCode;
    PurchasingInfoRecordUpdateCode_desc = 'PurchasingInfoRecordUpdateCode desc';
    InventorySpecialStockType;
    InventorySpecialStockType_desc = 'InventorySpecialStockType desc';
    DeliveryDocumentType;
    DeliveryDocumentType_desc = 'DeliveryDocumentType desc';
    IssuingStorageLocation;
    IssuingStorageLocation_desc = 'IssuingStorageLocation desc';
    AllocationTable;
    AllocationTable_desc = 'AllocationTable desc';
    AllocationTableItem;
    AllocationTableItem_desc = 'AllocationTableItem desc';
    RetailPromotion;
    RetailPromotion_desc = 'RetailPromotion desc';
    PurgConfigurableItemNumber;
    PurgConfigurableItemNumber_desc = 'PurgConfigurableItemNumber desc';
    PurgDocAggrgdSubitemCategory;
    PurgDocAggrgdSubitemCategory_desc = 'PurgDocAggrgdSubitemCategory desc';
    PurgExternalSortNumber;
    PurgExternalSortNumber_desc = 'PurgExternalSortNumber desc';
    Batch;
    Batch_desc = 'Batch desc';
    PurchasingItemIsFreeOfCharge;
    PurchasingItemIsFreeOfCharge_desc = 'PurchasingItemIsFreeOfCharge desc';
    DownPaymentType;
    DownPaymentType_desc = 'DownPaymentType desc';
    DownPaymentPercentageOfTotAmt;
    DownPaymentPercentageOfTotAmt_desc = 'DownPaymentPercentageOfTotAmt desc';
    DownPaymentAmount;
    DownPaymentAmount_desc = 'DownPaymentAmount desc';
    DownPaymentDueDate;
    DownPaymentDueDate_desc = 'DownPaymentDueDate desc';
    ExpectedOverallLimitAmount;
    ExpectedOverallLimitAmount_desc = 'ExpectedOverallLimitAmount desc';
    OverallLimitAmount;
    OverallLimitAmount_desc = 'OverallLimitAmount desc';
    PurContractForOverallLimit;
    PurContractForOverallLimit_desc = 'PurContractForOverallLimit desc';
    PurContractItemForOverallLimit;
    PurContractItemForOverallLimit_desc = 'PurContractItemForOverallLimit desc';
    PurgProdCmplncSupplierStatus;
    PurgProdCmplncSupplierStatus_desc = 'PurgProdCmplncSupplierStatus desc';
    PurgProductMarketabilityStatus;
    PurgProductMarketabilityStatus_desc = 'PurgProductMarketabilityStatus desc';
    PurgSafetyDataSheetStatus;
    PurgSafetyDataSheetStatus_desc = 'PurgSafetyDataSheetStatus desc';
    PurgProdCmplncDngrsGoodsStatus;
    PurgProdCmplncDngrsGoodsStatus_desc = 'PurgProdCmplncDngrsGoodsStatus desc';
    BR_MaterialOrigin;
    BR_MaterialOrigin_desc = 'BR_MaterialOrigin desc';
    BR_MaterialUsage;
    BR_MaterialUsage_desc = 'BR_MaterialUsage desc';
    BR_CFOPCategory;
    BR_CFOPCategory_desc = 'BR_CFOPCategory desc';
    BR_NCM;
    BR_NCM_desc = 'BR_NCM desc';
    ConsumptionTaxCtrlCode;
    ConsumptionTaxCtrlCode_desc = 'ConsumptionTaxCtrlCode desc';
    BR_IsProducedInHouse;
    BR_IsProducedInHouse_desc = 'BR_IsProducedInHouse desc';
    ProductSeasonYear;
    ProductSeasonYear_desc = 'ProductSeasonYear desc';
    ProductSeason;
    ProductSeason_desc = 'ProductSeason desc';
    ProductCollection;
    ProductCollection_desc = 'ProductCollection desc';
    ProductTheme;
    ProductTheme_desc = 'ProductTheme desc';
    SeasonCompletenessStatus;
    SeasonCompletenessStatus_desc = 'SeasonCompletenessStatus desc';
    ShippingGroupRule;
    ShippingGroupRule_desc = 'ShippingGroupRule desc';
    ShippingGroupNumber;
    ShippingGroupNumber_desc = 'ShippingGroupNumber desc';
    ProductCharacteristic1;
    ProductCharacteristic1_desc = 'ProductCharacteristic1 desc';
    ProductCharacteristic2;
    ProductCharacteristic2_desc = 'ProductCharacteristic2 desc';
    ProductCharacteristic3;
    ProductCharacteristic3_desc = 'ProductCharacteristic3 desc';
    PurgDocSubitemCategory;
    PurgDocSubitemCategory_desc = 'PurgDocSubitemCategory desc';
    DiversionStatus;
    DiversionStatus_desc = 'DiversionStatus desc';
    ReferenceDocumentNumber;
    ReferenceDocumentNumber_desc = 'ReferenceDocumentNumber desc';
    ReferenceDocumentItem;
    ReferenceDocumentItem_desc = 'ReferenceDocumentItem desc';
    PurchaseOrderReferenceType;
    PurchaseOrderReferenceType_desc = 'PurchaseOrderReferenceType desc';
    RefDocSchdLnNmbrForTrcblyInPO;
    RefDocSchdLnNmbrForTrcblyInPO_desc = 'RefDocSchdLnNmbrForTrcblyInPO desc';
    ItemHasValueAddedService;
    ItemHasValueAddedService_desc = 'ItemHasValueAddedService desc';
    ValAddedSrvcParentItmNumber;
    ValAddedSrvcParentItmNumber_desc = 'ValAddedSrvcParentItmNumber desc';
    StockSegment;
    StockSegment_desc = 'StockSegment desc';
    SAP__Messages;
    SAP__Messages_desc = 'SAP__Messages desc';
  };

  @assert.range : true
  type anonymous.type35 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    PurchaseOrderCategory;
    DocumentCurrency;
    PurchasingDocumentDeletionCode;
    MaterialGroup;
    Material;
    MaterialType;
    SupplierMaterialNumber;
    SupplierSubrange;
    ManufacturerPartNmbr;
    Manufacturer;
    ManufacturerMaterial;
    PurchaseOrderItemText;
    ProductTypeCode;
    CompanyCode;
    Plant;
    ManualDeliveryAddressID;
    ReferenceDeliveryAddressID;
    Customer;
    Subcontractor;
    SupplierIsSubcontractor;
    CrossPlantConfigurableProduct;
    ArticleCategory;
    PlndOrderReplnmtElmntType;
    ProductPurchasePointsQtyUnit;
    ProductPurchasePointsQty;
    StorageLocation;
    PurchaseOrderQuantityUnit;
    OrderItemQtyToBaseQtyNmrtr;
    OrderItemQtyToBaseQtyDnmntr;
    NetPriceQuantity;
    IsCompletelyDelivered;
    IsFinallyInvoiced;
    GoodsReceiptIsExpected;
    InvoiceIsExpected;
    IsOrderAcknRqd;
    InvoiceIsGoodsReceiptBased;
    PurchaseContract;
    PurchaseContractItem;
    PurchaseRequisition;
    PurchaseRequisitionItem;
    RequirementTracking;
    SupplierQuotation;
    SupplierQuotationItem;
    EvaldRcptSettlmtIsAllowed;
    UnlimitedOverdeliveryIsAllowed;
    OverdelivTolrtdLmtRatioInPct;
    UnderdelivTolrtdLmtRatioInPct;
    RequisitionerName;
    PlannedDeliveryDurationInDays;
    GoodsReceiptDurationInDays;
    PartialDeliveryIsAllowed;
    ConsumptionPosting;
    ServicePerformer;
    ServicePackage;
    BaseUnit;
    PurchaseOrderItemCategory;
    ProfitCenter;
    OrderPriceUnit;
    ItemVolumeUnit;
    ItemWeightUnit;
    MultipleAcctAssgmtDistribution;
    PartialInvoiceDistribution;
    PricingDateControl;
    IsStatisticalItem;
    PurchasingParentItem;
    GoodsReceiptLatestCreationDate;
    IsReturnsItem;
    PurchasingOrderReason;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsLocation1;
    IncotermsLocation2;
    PriorSupplier;
    InternationalArticleNumber;
    IntrastatServiceCode;
    CommodityCode;
    MaterialFreightGroup;
    DiscountInKindEligibility;
    PurgItemIsBlockedForDelivery;
    SupplierConfirmationControlKey;
    PurgDocOrderAcknNumber;
    PriceIsToBePrinted;
    AccountAssignmentCategory;
    PurchasingInfoRecord;
    NetAmount;
    GrossAmount;
    EffectiveAmount;
    Subtotal1Amount;
    Subtotal2Amount;
    Subtotal3Amount;
    Subtotal4Amount;
    Subtotal5Amount;
    Subtotal6Amount;
    OrderQuantity;
    NetPriceAmount;
    ItemVolume;
    ItemGrossWeight;
    ItemNetWeight;
    OrderPriceUnitToOrderUnitNmrtr;
    OrdPriceUnitToOrderUnitDnmntr;
    GoodsReceiptIsNonValuated;
    IsToBeAcceptedAtOrigin;
    TaxCode;
    TaxJurisdiction;
    TaxCountry;
    TaxDeterminationDate;
    ShippingInstruction;
    NonDeductibleInputTaxAmount;
    StockType;
    ValuationType;
    ValuationCategory;
    ItemIsRejectedBySupplier;
    PurgDocPriceDate;
    PurchasingInfoRecordUpdateCode;
    InventorySpecialStockType;
    DeliveryDocumentType;
    IssuingStorageLocation;
    AllocationTable;
    AllocationTableItem;
    RetailPromotion;
    PurgConfigurableItemNumber;
    PurgDocAggrgdSubitemCategory;
    PurgExternalSortNumber;
    Batch;
    PurchasingItemIsFreeOfCharge;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    ExpectedOverallLimitAmount;
    OverallLimitAmount;
    PurContractForOverallLimit;
    PurContractItemForOverallLimit;
    PurgProdCmplncSupplierStatus;
    PurgProductMarketabilityStatus;
    PurgSafetyDataSheetStatus;
    PurgProdCmplncDngrsGoodsStatus;
    BR_MaterialOrigin;
    BR_MaterialUsage;
    BR_CFOPCategory;
    BR_NCM;
    ConsumptionTaxCtrlCode;
    BR_IsProducedInHouse;
    ProductSeasonYear;
    ProductSeason;
    ProductCollection;
    ProductTheme;
    SeasonCompletenessStatus;
    ShippingGroupRule;
    ShippingGroupNumber;
    ProductCharacteristic1;
    ProductCharacteristic2;
    ProductCharacteristic3;
    PurgDocSubitemCategory;
    DiversionStatus;
    ReferenceDocumentNumber;
    ReferenceDocumentItem;
    PurchaseOrderReferenceType;
    RefDocSchdLnNmbrForTrcblyInPO;
    ItemHasValueAddedService;
    ValAddedSrvcParentItmNumber;
    StockSegment;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type36 : String enum {
    _ = '*';
    _DeliveryAddress;
    _POItemValueAddedService;
    _PurchaseOrder;
    _PurchaseOrderInvoicingPlan;
    _PurchaseOrderItemNote;
    _PurchaseOrderItemReturn;
    _PurchaseOrderScheduleLineTP;
    _PurOrdAccountAssignment;
    _PurOrdPricingElement;
  };

  @assert.range : true
  type anonymous.type37 : String enum {
    PurchaseOrder;
    PurchaseOrder_desc = 'PurchaseOrder desc';
    TextObjectType;
    TextObjectType_desc = 'TextObjectType desc';
    Language;
    Language_desc = 'Language desc';
  };

  @assert.range : true
  type anonymous.type38 : String enum {
    PurchaseOrder;
    TextObjectType;
    Language;
    PlainLongText;
  };

  @assert.range : true
  type anonymous.type39 : String enum {
    _ = '*';
    _PurchaseOrder;
  };

  @assert.range : true
  type anonymous.type40 : String enum {
    PurchaseOrder;
    PurchaseOrder_desc = 'PurchaseOrder desc';
    PurchaseOrderItem;
    PurchaseOrderItem_desc = 'PurchaseOrderItem desc';
    AccountAssignmentNumber;
    AccountAssignmentNumber_desc = 'AccountAssignmentNumber desc';
    CostCenter;
    CostCenter_desc = 'CostCenter desc';
    MasterFixedAsset;
    MasterFixedAsset_desc = 'MasterFixedAsset desc';
    ProjectNetwork;
    ProjectNetwork_desc = 'ProjectNetwork desc';
    NetworkActivity;
    NetworkActivity_desc = 'NetworkActivity desc';
    OrderQuantityUnit;
    OrderQuantityUnit_desc = 'OrderQuantityUnit desc';
    Quantity;
    Quantity_desc = 'Quantity desc';
    MultipleAcctAssgmtDistrPercent;
    MultipleAcctAssgmtDistrPercent_desc = 'MultipleAcctAssgmtDistrPercent desc';
    DocumentCurrency;
    DocumentCurrency_desc = 'DocumentCurrency desc';
    PurgDocNetAmount;
    PurgDocNetAmount_desc = 'PurgDocNetAmount desc';
    IsDeleted;
    IsDeleted_desc = 'IsDeleted desc';
    GLAccount;
    GLAccount_desc = 'GLAccount desc';
    BusinessArea;
    BusinessArea_desc = 'BusinessArea desc';
    SalesOrder;
    SalesOrder_desc = 'SalesOrder desc';
    SalesOrderItem;
    SalesOrderItem_desc = 'SalesOrderItem desc';
    SalesOrderScheduleLine;
    SalesOrderScheduleLine_desc = 'SalesOrderScheduleLine desc';
    FixedAsset;
    FixedAsset_desc = 'FixedAsset desc';
    OrderID;
    OrderID_desc = 'OrderID desc';
    UnloadingPointName;
    UnloadingPointName_desc = 'UnloadingPointName desc';
    ControllingArea;
    ControllingArea_desc = 'ControllingArea desc';
    CostObject;
    CostObject_desc = 'CostObject desc';
    ProfitCenter;
    ProfitCenter_desc = 'ProfitCenter desc';
    WBSElementInternalID;
    WBSElementInternalID_desc = 'WBSElementInternalID desc';
    WBSElementExternalID;
    WBSElementExternalID_desc = 'WBSElementExternalID desc';
    ProjectNetworkInternalID;
    ProjectNetworkInternalID_desc = 'ProjectNetworkInternalID desc';
    CommitmentItemShortID;
    CommitmentItemShortID_desc = 'CommitmentItemShortID desc';
    FundsCenter;
    FundsCenter_desc = 'FundsCenter desc';
    Fund;
    Fund_desc = 'Fund desc';
    FunctionalArea;
    FunctionalArea_desc = 'FunctionalArea desc';
    GoodsRecipientName;
    GoodsRecipientName_desc = 'GoodsRecipientName desc';
    IsFinallyInvoiced;
    IsFinallyInvoiced_desc = 'IsFinallyInvoiced desc';
    NetworkActivityInternalID;
    NetworkActivityInternalID_desc = 'NetworkActivityInternalID desc';
    PartnerAccountNumber;
    PartnerAccountNumber_desc = 'PartnerAccountNumber desc';
    JointVentureRecoveryCode;
    JointVentureRecoveryCode_desc = 'JointVentureRecoveryCode desc';
    SettlementReferenceDate;
    SettlementReferenceDate_desc = 'SettlementReferenceDate desc';
    OrderInternalID;
    OrderInternalID_desc = 'OrderInternalID desc';
    OrderIntBillOfOperationsItem;
    OrderIntBillOfOperationsItem_desc = 'OrderIntBillOfOperationsItem desc';
    TaxCode;
    TaxCode_desc = 'TaxCode desc';
    TaxJurisdiction;
    TaxJurisdiction_desc = 'TaxJurisdiction desc';
    NonDeductibleInputTaxAmount;
    NonDeductibleInputTaxAmount_desc = 'NonDeductibleInputTaxAmount desc';
    CostCtrActivityType;
    CostCtrActivityType_desc = 'CostCtrActivityType desc';
    BusinessProcess;
    BusinessProcess_desc = 'BusinessProcess desc';
    GrantID;
    GrantID_desc = 'GrantID desc';
    BudgetPeriod;
    BudgetPeriod_desc = 'BudgetPeriod desc';
    EarmarkedFundsDocument;
    EarmarkedFundsDocument_desc = 'EarmarkedFundsDocument desc';
    EarmarkedFundsDocumentItem;
    EarmarkedFundsDocumentItem_desc = 'EarmarkedFundsDocumentItem desc';
    ValidityDate;
    ValidityDate_desc = 'ValidityDate desc';
    ChartOfAccounts;
    ChartOfAccounts_desc = 'ChartOfAccounts desc';
    ServiceDocumentType;
    ServiceDocumentType_desc = 'ServiceDocumentType desc';
    ServiceDocument;
    ServiceDocument_desc = 'ServiceDocument desc';
    ServiceDocumentItem;
    ServiceDocumentItem_desc = 'ServiceDocumentItem desc';
    CreationDate;
    CreationDate_desc = 'CreationDate desc';
    IsAcctLineFinal;
    IsAcctLineFinal_desc = 'IsAcctLineFinal desc';
    AcctLineFinalReason;
    AcctLineFinalReason_desc = 'AcctLineFinalReason desc';
    CompanyCode;
    CompanyCode_desc = 'CompanyCode desc';
    SAP__Messages;
    SAP__Messages_desc = 'SAP__Messages desc';
  };

  @assert.range : true
  type anonymous.type41 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    AccountAssignmentNumber;
    CostCenter;
    MasterFixedAsset;
    ProjectNetwork;
    NetworkActivity;
    OrderQuantityUnit;
    Quantity;
    MultipleAcctAssgmtDistrPercent;
    DocumentCurrency;
    PurgDocNetAmount;
    IsDeleted;
    GLAccount;
    BusinessArea;
    SalesOrder;
    SalesOrderItem;
    SalesOrderScheduleLine;
    FixedAsset;
    OrderID;
    UnloadingPointName;
    ControllingArea;
    CostObject;
    ProfitCenter;
    WBSElementInternalID;
    WBSElementExternalID;
    ProjectNetworkInternalID;
    CommitmentItemShortID;
    FundsCenter;
    Fund;
    FunctionalArea;
    GoodsRecipientName;
    IsFinallyInvoiced;
    NetworkActivityInternalID;
    PartnerAccountNumber;
    JointVentureRecoveryCode;
    SettlementReferenceDate;
    OrderInternalID;
    OrderIntBillOfOperationsItem;
    TaxCode;
    TaxJurisdiction;
    NonDeductibleInputTaxAmount;
    CostCtrActivityType;
    BusinessProcess;
    GrantID;
    BudgetPeriod;
    EarmarkedFundsDocument;
    EarmarkedFundsDocumentItem;
    ValidityDate;
    ChartOfAccounts;
    ServiceDocumentType;
    ServiceDocument;
    ServiceDocumentItem;
    CreationDate;
    IsAcctLineFinal;
    AcctLineFinalReason;
    CompanyCode;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type42 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItem;
  };

  @assert.range : true
  type anonymous.type43 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    AccountAssignmentNumber;
    CostCenter;
    MasterFixedAsset;
    ProjectNetwork;
    NetworkActivity;
    OrderQuantityUnit;
    Quantity;
    MultipleAcctAssgmtDistrPercent;
    DocumentCurrency;
    PurgDocNetAmount;
    IsDeleted;
    GLAccount;
    BusinessArea;
    SalesOrder;
    SalesOrderItem;
    SalesOrderScheduleLine;
    FixedAsset;
    OrderID;
    UnloadingPointName;
    ControllingArea;
    CostObject;
    ProfitCenter;
    WBSElementInternalID;
    WBSElementExternalID;
    ProjectNetworkInternalID;
    CommitmentItemShortID;
    FundsCenter;
    Fund;
    FunctionalArea;
    GoodsRecipientName;
    IsFinallyInvoiced;
    NetworkActivityInternalID;
    PartnerAccountNumber;
    JointVentureRecoveryCode;
    SettlementReferenceDate;
    OrderInternalID;
    OrderIntBillOfOperationsItem;
    TaxCode;
    TaxJurisdiction;
    NonDeductibleInputTaxAmount;
    CostCtrActivityType;
    BusinessProcess;
    GrantID;
    BudgetPeriod;
    EarmarkedFundsDocument;
    EarmarkedFundsDocumentItem;
    ValidityDate;
    ChartOfAccounts;
    ServiceDocumentType;
    ServiceDocument;
    ServiceDocumentItem;
    CreationDate;
    IsAcctLineFinal;
    AcctLineFinalReason;
    CompanyCode;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type44 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItem;
  };

  @assert.range : true
  type anonymous.type45 : String enum {
    PurchaseOrder;
    PurchaseOrderType;
    PurchaseOrderSubtype;
    PurchasingDocumentOrigin;
    PurchasingDocumentProcessCode;
    CreatedByUser;
    CreationDate;
    PurchaseOrderDate;
    LastChangeDateTime;
    ValidityStartDate;
    ValidityEndDate;
    Language;
    PurchaseOrderDeletionCode;
    ReleaseIsNotCompleted;
    PurchasingCompletenessStatus;
    PurchasingProcessingStatus;
    PurgReleaseSequenceStatus;
    ReleaseCode;
    PurchasingReleaseStrategy;
    PurgReasonForDocCancellation;
    CompanyCode;
    PurchasingOrganization;
    PurchasingGroup;
    Supplier;
    ManualSupplierAddressID;
    SupplierAddressID;
    SupplierRespSalesPersonName;
    SupplierPhoneNumber;
    SupplyingSupplier;
    SupplyingPlant;
    InvoicingParty;
    Customer;
    PurchaseContract;
    SupplierQuotationExternalID;
    QuotationSubmissionDate;
    ItemNumberIntervalForSubItems;
    PaymentTerms;
    CashDiscount1Days;
    CashDiscount2Days;
    NetPaymentDays;
    CashDiscount1Percent;
    CashDiscount2Percent;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsVersion;
    IncotermsLocation1;
    IncotermsLocation2;
    IsIntrastatReportingRelevant;
    IsIntrastatReportingExcluded;
    CorrespncExternalReference;
    CorrespncInternalReference;
    PricingDocument;
    PricingProcedure;
    DocumentCurrency;
    ExchangeRate;
    ExchangeRateIsFixed;
    TaxReturnCountry;
    VATRegistrationCountry;
    PurgAggrgdProdCmplncSuplrSts;
    PurgAggrgdProdMarketabilitySts;
    PurgAggrgdSftyDataSheetStatus;
    PurgProdCmplncTotDngrsGoodsSts;
    PurchasingCollectiveNumber;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type46 : String enum {
    _ = '*';
    _PurchaseOrderItem;
    _PurchaseOrderNote;
    _PurchaseOrderPartner;
    _SupplierAddress;
  };

  @assert.range : true
  type anonymous.type47 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    PurchaseOrderCategory;
    DocumentCurrency;
    PurchasingDocumentDeletionCode;
    MaterialGroup;
    Material;
    MaterialType;
    SupplierMaterialNumber;
    SupplierSubrange;
    ManufacturerPartNmbr;
    Manufacturer;
    ManufacturerMaterial;
    PurchaseOrderItemText;
    ProductTypeCode;
    CompanyCode;
    Plant;
    ManualDeliveryAddressID;
    ReferenceDeliveryAddressID;
    Customer;
    Subcontractor;
    SupplierIsSubcontractor;
    CrossPlantConfigurableProduct;
    ArticleCategory;
    PlndOrderReplnmtElmntType;
    ProductPurchasePointsQtyUnit;
    ProductPurchasePointsQty;
    StorageLocation;
    PurchaseOrderQuantityUnit;
    OrderItemQtyToBaseQtyNmrtr;
    OrderItemQtyToBaseQtyDnmntr;
    NetPriceQuantity;
    IsCompletelyDelivered;
    IsFinallyInvoiced;
    GoodsReceiptIsExpected;
    InvoiceIsExpected;
    IsOrderAcknRqd;
    InvoiceIsGoodsReceiptBased;
    PurchaseContract;
    PurchaseContractItem;
    PurchaseRequisition;
    PurchaseRequisitionItem;
    RequirementTracking;
    SupplierQuotation;
    SupplierQuotationItem;
    EvaldRcptSettlmtIsAllowed;
    UnlimitedOverdeliveryIsAllowed;
    OverdelivTolrtdLmtRatioInPct;
    UnderdelivTolrtdLmtRatioInPct;
    RequisitionerName;
    PlannedDeliveryDurationInDays;
    GoodsReceiptDurationInDays;
    PartialDeliveryIsAllowed;
    ConsumptionPosting;
    ServicePerformer;
    ServicePackage;
    BaseUnit;
    PurchaseOrderItemCategory;
    ProfitCenter;
    OrderPriceUnit;
    ItemVolumeUnit;
    ItemWeightUnit;
    MultipleAcctAssgmtDistribution;
    PartialInvoiceDistribution;
    PricingDateControl;
    IsStatisticalItem;
    PurchasingParentItem;
    GoodsReceiptLatestCreationDate;
    IsReturnsItem;
    PurchasingOrderReason;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsLocation1;
    IncotermsLocation2;
    PriorSupplier;
    InternationalArticleNumber;
    IntrastatServiceCode;
    CommodityCode;
    MaterialFreightGroup;
    DiscountInKindEligibility;
    PurgItemIsBlockedForDelivery;
    SupplierConfirmationControlKey;
    PurgDocOrderAcknNumber;
    PriceIsToBePrinted;
    AccountAssignmentCategory;
    PurchasingInfoRecord;
    NetAmount;
    GrossAmount;
    EffectiveAmount;
    Subtotal1Amount;
    Subtotal2Amount;
    Subtotal3Amount;
    Subtotal4Amount;
    Subtotal5Amount;
    Subtotal6Amount;
    OrderQuantity;
    NetPriceAmount;
    ItemVolume;
    ItemGrossWeight;
    ItemNetWeight;
    OrderPriceUnitToOrderUnitNmrtr;
    OrdPriceUnitToOrderUnitDnmntr;
    GoodsReceiptIsNonValuated;
    IsToBeAcceptedAtOrigin;
    TaxCode;
    TaxJurisdiction;
    TaxCountry;
    TaxDeterminationDate;
    ShippingInstruction;
    NonDeductibleInputTaxAmount;
    StockType;
    ValuationType;
    ValuationCategory;
    ItemIsRejectedBySupplier;
    PurgDocPriceDate;
    PurchasingInfoRecordUpdateCode;
    InventorySpecialStockType;
    DeliveryDocumentType;
    IssuingStorageLocation;
    AllocationTable;
    AllocationTableItem;
    RetailPromotion;
    PurgConfigurableItemNumber;
    PurgDocAggrgdSubitemCategory;
    PurgExternalSortNumber;
    Batch;
    PurchasingItemIsFreeOfCharge;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    ExpectedOverallLimitAmount;
    OverallLimitAmount;
    PurContractForOverallLimit;
    PurContractItemForOverallLimit;
    PurgProdCmplncSupplierStatus;
    PurgProductMarketabilityStatus;
    PurgSafetyDataSheetStatus;
    PurgProdCmplncDngrsGoodsStatus;
    BR_MaterialOrigin;
    BR_MaterialUsage;
    BR_CFOPCategory;
    BR_NCM;
    ConsumptionTaxCtrlCode;
    BR_IsProducedInHouse;
    ProductSeasonYear;
    ProductSeason;
    ProductCollection;
    ProductTheme;
    SeasonCompletenessStatus;
    ShippingGroupRule;
    ShippingGroupNumber;
    ProductCharacteristic1;
    ProductCharacteristic2;
    ProductCharacteristic3;
    PurgDocSubitemCategory;
    DiversionStatus;
    ReferenceDocumentNumber;
    ReferenceDocumentItem;
    PurchaseOrderReferenceType;
    RefDocSchdLnNmbrForTrcblyInPO;
    ItemHasValueAddedService;
    ValAddedSrvcParentItmNumber;
    StockSegment;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type48 : String enum {
    _ = '*';
    _DeliveryAddress;
    _POItemValueAddedService;
    _PurchaseOrder;
    _PurchaseOrderInvoicingPlan;
    _PurchaseOrderItemNote;
    _PurchaseOrderItemReturn;
    _PurchaseOrderScheduleLineTP;
    _PurOrdAccountAssignment;
    _PurOrdPricingElement;
  };

  @assert.range : true
  type anonymous.type49 : String enum {
    PurchaseOrder;
    PurchaseOrder_desc = 'PurchaseOrder desc';
    PurchaseOrderItem;
    PurchaseOrderItem_desc = 'PurchaseOrderItem desc';
    InvoicingPlan;
    InvoicingPlan_desc = 'InvoicingPlan desc';
    InvoicingPlanType;
    InvoicingPlanType_desc = 'InvoicingPlanType desc';
    InvoicingPlanStartDate;
    InvoicingPlanStartDate_desc = 'InvoicingPlanStartDate desc';
    InvoicingPlanEndDate;
    InvoicingPlanEndDate_desc = 'InvoicingPlanEndDate desc';
    InvoicingPlanNextInvcDateRule;
    InvoicingPlanNextInvcDateRule_desc = 'InvoicingPlanNextInvcDateRule desc';
    PurchasingOrganization;
    PurchasingOrganization_desc = 'PurchasingOrganization desc';
    PurchasingGroup;
    PurchasingGroup_desc = 'PurchasingGroup desc';
    PurchaseOrderType;
    PurchaseOrderType_desc = 'PurchaseOrderType desc';
    Plant;
    Plant_desc = 'Plant desc';
    SAP__Messages;
    SAP__Messages_desc = 'SAP__Messages desc';
  };

  @assert.range : true
  type anonymous.type50 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    InvoicingPlan;
    InvoicingPlanType;
    InvoicingPlanStartDate;
    InvoicingPlanEndDate;
    InvoicingPlanNextInvcDateRule;
    PurchasingOrganization;
    PurchasingGroup;
    PurchaseOrderType;
    Plant;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type51 : String enum {
    _ = '*';
    _POInvoicingPlanItem;
    _PurchaseOrder;
    _PurchaseOrderItem;
  };

  @assert.range : true
  type anonymous.type52 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    InvoicingPlan;
    InvoicingPlanType;
    InvoicingPlanStartDate;
    InvoicingPlanEndDate;
    InvoicingPlanNextInvcDateRule;
    PurchasingOrganization;
    PurchasingGroup;
    PurchaseOrderType;
    Plant;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type53 : String enum {
    _ = '*';
    _POInvoicingPlanItem;
    _PurchaseOrder;
    _PurchaseOrderItem;
  };

  @assert.range : true
  type anonymous.type54 : String enum {
    PurchaseOrder;
    PurchaseOrder_desc = 'PurchaseOrder desc';
    PurchaseOrderItem;
    PurchaseOrderItem_desc = 'PurchaseOrderItem desc';
    InvoicingPlanItem;
    InvoicingPlanItem_desc = 'InvoicingPlanItem desc';
    InvoicingPlan;
    InvoicingPlan_desc = 'InvoicingPlan desc';
    InvoicingPlanSettlementFromDte;
    InvoicingPlanSettlementFromDte_desc = 'InvoicingPlanSettlementFromDte desc';
    InvoicingPlanSettlementToDte;
    InvoicingPlanSettlementToDte_desc = 'InvoicingPlanSettlementToDte desc';
    InvoicingPlanInvoicingDate;
    InvoicingPlanInvoicingDate_desc = 'InvoicingPlanInvoicingDate desc';
    InvoicingPlanAmount;
    InvoicingPlanAmount_desc = 'InvoicingPlanAmount desc';
    TransactionCurrency;
    TransactionCurrency_desc = 'TransactionCurrency desc';
    PurchasingOrganization;
    PurchasingOrganization_desc = 'PurchasingOrganization desc';
    PurchasingGroup;
    PurchasingGroup_desc = 'PurchasingGroup desc';
    PurchaseOrderType;
    PurchaseOrderType_desc = 'PurchaseOrderType desc';
    Plant;
    Plant_desc = 'Plant desc';
    SAP__Messages;
    SAP__Messages_desc = 'SAP__Messages desc';
  };

  @assert.range : true
  type anonymous.type55 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    InvoicingPlanItem;
    InvoicingPlan;
    InvoicingPlanSettlementFromDte;
    InvoicingPlanSettlementToDte;
    InvoicingPlanInvoicingDate;
    InvoicingPlanAmount;
    TransactionCurrency;
    PurchasingOrganization;
    PurchasingGroup;
    PurchaseOrderType;
    Plant;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type56 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderInvoicingPlan;
    _PurchaseOrderItem;
  };

  @assert.range : true
  type anonymous.type57 : String enum {
    PurchaseOrder;
    PurchaseOrderType;
    PurchaseOrderSubtype;
    PurchasingDocumentOrigin;
    PurchasingDocumentProcessCode;
    CreatedByUser;
    CreationDate;
    PurchaseOrderDate;
    LastChangeDateTime;
    ValidityStartDate;
    ValidityEndDate;
    Language;
    PurchaseOrderDeletionCode;
    ReleaseIsNotCompleted;
    PurchasingCompletenessStatus;
    PurchasingProcessingStatus;
    PurgReleaseSequenceStatus;
    ReleaseCode;
    PurchasingReleaseStrategy;
    PurgReasonForDocCancellation;
    CompanyCode;
    PurchasingOrganization;
    PurchasingGroup;
    Supplier;
    ManualSupplierAddressID;
    SupplierAddressID;
    SupplierRespSalesPersonName;
    SupplierPhoneNumber;
    SupplyingSupplier;
    SupplyingPlant;
    InvoicingParty;
    Customer;
    PurchaseContract;
    SupplierQuotationExternalID;
    QuotationSubmissionDate;
    ItemNumberIntervalForSubItems;
    PaymentTerms;
    CashDiscount1Days;
    CashDiscount2Days;
    NetPaymentDays;
    CashDiscount1Percent;
    CashDiscount2Percent;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsVersion;
    IncotermsLocation1;
    IncotermsLocation2;
    IsIntrastatReportingRelevant;
    IsIntrastatReportingExcluded;
    CorrespncExternalReference;
    CorrespncInternalReference;
    PricingDocument;
    PricingProcedure;
    DocumentCurrency;
    ExchangeRate;
    ExchangeRateIsFixed;
    TaxReturnCountry;
    VATRegistrationCountry;
    PurgAggrgdProdCmplncSuplrSts;
    PurgAggrgdProdMarketabilitySts;
    PurgAggrgdSftyDataSheetStatus;
    PurgProdCmplncTotDngrsGoodsSts;
    PurchasingCollectiveNumber;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type58 : String enum {
    _ = '*';
    _PurchaseOrderItem;
    _PurchaseOrderNote;
    _PurchaseOrderPartner;
    _SupplierAddress;
  };

  @assert.range : true
  type anonymous.type59 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    PurchaseOrderCategory;
    DocumentCurrency;
    PurchasingDocumentDeletionCode;
    MaterialGroup;
    Material;
    MaterialType;
    SupplierMaterialNumber;
    SupplierSubrange;
    ManufacturerPartNmbr;
    Manufacturer;
    ManufacturerMaterial;
    PurchaseOrderItemText;
    ProductTypeCode;
    CompanyCode;
    Plant;
    ManualDeliveryAddressID;
    ReferenceDeliveryAddressID;
    Customer;
    Subcontractor;
    SupplierIsSubcontractor;
    CrossPlantConfigurableProduct;
    ArticleCategory;
    PlndOrderReplnmtElmntType;
    ProductPurchasePointsQtyUnit;
    ProductPurchasePointsQty;
    StorageLocation;
    PurchaseOrderQuantityUnit;
    OrderItemQtyToBaseQtyNmrtr;
    OrderItemQtyToBaseQtyDnmntr;
    NetPriceQuantity;
    IsCompletelyDelivered;
    IsFinallyInvoiced;
    GoodsReceiptIsExpected;
    InvoiceIsExpected;
    IsOrderAcknRqd;
    InvoiceIsGoodsReceiptBased;
    PurchaseContract;
    PurchaseContractItem;
    PurchaseRequisition;
    PurchaseRequisitionItem;
    RequirementTracking;
    SupplierQuotation;
    SupplierQuotationItem;
    EvaldRcptSettlmtIsAllowed;
    UnlimitedOverdeliveryIsAllowed;
    OverdelivTolrtdLmtRatioInPct;
    UnderdelivTolrtdLmtRatioInPct;
    RequisitionerName;
    PlannedDeliveryDurationInDays;
    GoodsReceiptDurationInDays;
    PartialDeliveryIsAllowed;
    ConsumptionPosting;
    ServicePerformer;
    ServicePackage;
    BaseUnit;
    PurchaseOrderItemCategory;
    ProfitCenter;
    OrderPriceUnit;
    ItemVolumeUnit;
    ItemWeightUnit;
    MultipleAcctAssgmtDistribution;
    PartialInvoiceDistribution;
    PricingDateControl;
    IsStatisticalItem;
    PurchasingParentItem;
    GoodsReceiptLatestCreationDate;
    IsReturnsItem;
    PurchasingOrderReason;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsLocation1;
    IncotermsLocation2;
    PriorSupplier;
    InternationalArticleNumber;
    IntrastatServiceCode;
    CommodityCode;
    MaterialFreightGroup;
    DiscountInKindEligibility;
    PurgItemIsBlockedForDelivery;
    SupplierConfirmationControlKey;
    PurgDocOrderAcknNumber;
    PriceIsToBePrinted;
    AccountAssignmentCategory;
    PurchasingInfoRecord;
    NetAmount;
    GrossAmount;
    EffectiveAmount;
    Subtotal1Amount;
    Subtotal2Amount;
    Subtotal3Amount;
    Subtotal4Amount;
    Subtotal5Amount;
    Subtotal6Amount;
    OrderQuantity;
    NetPriceAmount;
    ItemVolume;
    ItemGrossWeight;
    ItemNetWeight;
    OrderPriceUnitToOrderUnitNmrtr;
    OrdPriceUnitToOrderUnitDnmntr;
    GoodsReceiptIsNonValuated;
    IsToBeAcceptedAtOrigin;
    TaxCode;
    TaxJurisdiction;
    TaxCountry;
    TaxDeterminationDate;
    ShippingInstruction;
    NonDeductibleInputTaxAmount;
    StockType;
    ValuationType;
    ValuationCategory;
    ItemIsRejectedBySupplier;
    PurgDocPriceDate;
    PurchasingInfoRecordUpdateCode;
    InventorySpecialStockType;
    DeliveryDocumentType;
    IssuingStorageLocation;
    AllocationTable;
    AllocationTableItem;
    RetailPromotion;
    PurgConfigurableItemNumber;
    PurgDocAggrgdSubitemCategory;
    PurgExternalSortNumber;
    Batch;
    PurchasingItemIsFreeOfCharge;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    ExpectedOverallLimitAmount;
    OverallLimitAmount;
    PurContractForOverallLimit;
    PurContractItemForOverallLimit;
    PurgProdCmplncSupplierStatus;
    PurgProductMarketabilityStatus;
    PurgSafetyDataSheetStatus;
    PurgProdCmplncDngrsGoodsStatus;
    BR_MaterialOrigin;
    BR_MaterialUsage;
    BR_CFOPCategory;
    BR_NCM;
    ConsumptionTaxCtrlCode;
    BR_IsProducedInHouse;
    ProductSeasonYear;
    ProductSeason;
    ProductCollection;
    ProductTheme;
    SeasonCompletenessStatus;
    ShippingGroupRule;
    ShippingGroupNumber;
    ProductCharacteristic1;
    ProductCharacteristic2;
    ProductCharacteristic3;
    PurgDocSubitemCategory;
    DiversionStatus;
    ReferenceDocumentNumber;
    ReferenceDocumentItem;
    PurchaseOrderReferenceType;
    RefDocSchdLnNmbrForTrcblyInPO;
    ItemHasValueAddedService;
    ValAddedSrvcParentItmNumber;
    StockSegment;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type60 : String enum {
    _ = '*';
    _DeliveryAddress;
    _POItemValueAddedService;
    _PurchaseOrder;
    _PurchaseOrderInvoicingPlan;
    _PurchaseOrderItemNote;
    _PurchaseOrderItemReturn;
    _PurchaseOrderScheduleLineTP;
    _PurOrdAccountAssignment;
    _PurOrdPricingElement;
  };

  @assert.range : true
  type anonymous.type61 : String enum {
    PurchaseOrder;
    PurchaseOrder_desc = 'PurchaseOrder desc';
    PurchaseOrderItem;
    PurchaseOrderItem_desc = 'PurchaseOrderItem desc';
    InvoicingPlanItem;
    InvoicingPlanItem_desc = 'InvoicingPlanItem desc';
    InvoicingPlan;
    InvoicingPlan_desc = 'InvoicingPlan desc';
    InvoicingPlanSettlementFromDte;
    InvoicingPlanSettlementFromDte_desc = 'InvoicingPlanSettlementFromDte desc';
    InvoicingPlanSettlementToDte;
    InvoicingPlanSettlementToDte_desc = 'InvoicingPlanSettlementToDte desc';
    InvoicingPlanInvoicingDate;
    InvoicingPlanInvoicingDate_desc = 'InvoicingPlanInvoicingDate desc';
    InvoicingPlanAmount;
    InvoicingPlanAmount_desc = 'InvoicingPlanAmount desc';
    TransactionCurrency;
    TransactionCurrency_desc = 'TransactionCurrency desc';
    PurchasingOrganization;
    PurchasingOrganization_desc = 'PurchasingOrganization desc';
    PurchasingGroup;
    PurchasingGroup_desc = 'PurchasingGroup desc';
    PurchaseOrderType;
    PurchaseOrderType_desc = 'PurchaseOrderType desc';
    Plant;
    Plant_desc = 'Plant desc';
    SAP__Messages;
    SAP__Messages_desc = 'SAP__Messages desc';
  };

  @assert.range : true
  type anonymous.type62 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    InvoicingPlanItem;
    InvoicingPlan;
    InvoicingPlanSettlementFromDte;
    InvoicingPlanSettlementToDte;
    InvoicingPlanInvoicingDate;
    InvoicingPlanAmount;
    TransactionCurrency;
    PurchasingOrganization;
    PurchasingGroup;
    PurchaseOrderType;
    Plant;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type63 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderInvoicingPlan;
    _PurchaseOrderItem;
  };

  @assert.range : true
  type anonymous.type64 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    InvoicingPlanItem;
    InvoicingPlan;
    InvoicingPlanSettlementFromDte;
    InvoicingPlanSettlementToDte;
    InvoicingPlanInvoicingDate;
    InvoicingPlanAmount;
    TransactionCurrency;
    PurchasingOrganization;
    PurchasingGroup;
    PurchaseOrderType;
    Plant;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type65 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderInvoicingPlan;
    _PurchaseOrderItem;
  };

  @assert.range : true
  type anonymous.type66 : String enum {
    PurchaseOrder;
    PurchaseOrderType;
    PurchaseOrderSubtype;
    PurchasingDocumentOrigin;
    PurchasingDocumentProcessCode;
    CreatedByUser;
    CreationDate;
    PurchaseOrderDate;
    LastChangeDateTime;
    ValidityStartDate;
    ValidityEndDate;
    Language;
    PurchaseOrderDeletionCode;
    ReleaseIsNotCompleted;
    PurchasingCompletenessStatus;
    PurchasingProcessingStatus;
    PurgReleaseSequenceStatus;
    ReleaseCode;
    PurchasingReleaseStrategy;
    PurgReasonForDocCancellation;
    CompanyCode;
    PurchasingOrganization;
    PurchasingGroup;
    Supplier;
    ManualSupplierAddressID;
    SupplierAddressID;
    SupplierRespSalesPersonName;
    SupplierPhoneNumber;
    SupplyingSupplier;
    SupplyingPlant;
    InvoicingParty;
    Customer;
    PurchaseContract;
    SupplierQuotationExternalID;
    QuotationSubmissionDate;
    ItemNumberIntervalForSubItems;
    PaymentTerms;
    CashDiscount1Days;
    CashDiscount2Days;
    NetPaymentDays;
    CashDiscount1Percent;
    CashDiscount2Percent;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsVersion;
    IncotermsLocation1;
    IncotermsLocation2;
    IsIntrastatReportingRelevant;
    IsIntrastatReportingExcluded;
    CorrespncExternalReference;
    CorrespncInternalReference;
    PricingDocument;
    PricingProcedure;
    DocumentCurrency;
    ExchangeRate;
    ExchangeRateIsFixed;
    TaxReturnCountry;
    VATRegistrationCountry;
    PurgAggrgdProdCmplncSuplrSts;
    PurgAggrgdProdMarketabilitySts;
    PurgAggrgdSftyDataSheetStatus;
    PurgProdCmplncTotDngrsGoodsSts;
    PurchasingCollectiveNumber;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type67 : String enum {
    _ = '*';
    _PurchaseOrderItem;
    _PurchaseOrderNote;
    _PurchaseOrderPartner;
    _SupplierAddress;
  };

  @assert.range : true
  type anonymous.type68 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    InvoicingPlan;
    InvoicingPlanType;
    InvoicingPlanStartDate;
    InvoicingPlanEndDate;
    InvoicingPlanNextInvcDateRule;
    PurchasingOrganization;
    PurchasingGroup;
    PurchaseOrderType;
    Plant;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type69 : String enum {
    _ = '*';
    _POInvoicingPlanItem;
    _PurchaseOrder;
    _PurchaseOrderItem;
  };

  @assert.range : true
  type anonymous.type70 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    PurchaseOrderCategory;
    DocumentCurrency;
    PurchasingDocumentDeletionCode;
    MaterialGroup;
    Material;
    MaterialType;
    SupplierMaterialNumber;
    SupplierSubrange;
    ManufacturerPartNmbr;
    Manufacturer;
    ManufacturerMaterial;
    PurchaseOrderItemText;
    ProductTypeCode;
    CompanyCode;
    Plant;
    ManualDeliveryAddressID;
    ReferenceDeliveryAddressID;
    Customer;
    Subcontractor;
    SupplierIsSubcontractor;
    CrossPlantConfigurableProduct;
    ArticleCategory;
    PlndOrderReplnmtElmntType;
    ProductPurchasePointsQtyUnit;
    ProductPurchasePointsQty;
    StorageLocation;
    PurchaseOrderQuantityUnit;
    OrderItemQtyToBaseQtyNmrtr;
    OrderItemQtyToBaseQtyDnmntr;
    NetPriceQuantity;
    IsCompletelyDelivered;
    IsFinallyInvoiced;
    GoodsReceiptIsExpected;
    InvoiceIsExpected;
    IsOrderAcknRqd;
    InvoiceIsGoodsReceiptBased;
    PurchaseContract;
    PurchaseContractItem;
    PurchaseRequisition;
    PurchaseRequisitionItem;
    RequirementTracking;
    SupplierQuotation;
    SupplierQuotationItem;
    EvaldRcptSettlmtIsAllowed;
    UnlimitedOverdeliveryIsAllowed;
    OverdelivTolrtdLmtRatioInPct;
    UnderdelivTolrtdLmtRatioInPct;
    RequisitionerName;
    PlannedDeliveryDurationInDays;
    GoodsReceiptDurationInDays;
    PartialDeliveryIsAllowed;
    ConsumptionPosting;
    ServicePerformer;
    ServicePackage;
    BaseUnit;
    PurchaseOrderItemCategory;
    ProfitCenter;
    OrderPriceUnit;
    ItemVolumeUnit;
    ItemWeightUnit;
    MultipleAcctAssgmtDistribution;
    PartialInvoiceDistribution;
    PricingDateControl;
    IsStatisticalItem;
    PurchasingParentItem;
    GoodsReceiptLatestCreationDate;
    IsReturnsItem;
    PurchasingOrderReason;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsLocation1;
    IncotermsLocation2;
    PriorSupplier;
    InternationalArticleNumber;
    IntrastatServiceCode;
    CommodityCode;
    MaterialFreightGroup;
    DiscountInKindEligibility;
    PurgItemIsBlockedForDelivery;
    SupplierConfirmationControlKey;
    PurgDocOrderAcknNumber;
    PriceIsToBePrinted;
    AccountAssignmentCategory;
    PurchasingInfoRecord;
    NetAmount;
    GrossAmount;
    EffectiveAmount;
    Subtotal1Amount;
    Subtotal2Amount;
    Subtotal3Amount;
    Subtotal4Amount;
    Subtotal5Amount;
    Subtotal6Amount;
    OrderQuantity;
    NetPriceAmount;
    ItemVolume;
    ItemGrossWeight;
    ItemNetWeight;
    OrderPriceUnitToOrderUnitNmrtr;
    OrdPriceUnitToOrderUnitDnmntr;
    GoodsReceiptIsNonValuated;
    IsToBeAcceptedAtOrigin;
    TaxCode;
    TaxJurisdiction;
    TaxCountry;
    TaxDeterminationDate;
    ShippingInstruction;
    NonDeductibleInputTaxAmount;
    StockType;
    ValuationType;
    ValuationCategory;
    ItemIsRejectedBySupplier;
    PurgDocPriceDate;
    PurchasingInfoRecordUpdateCode;
    InventorySpecialStockType;
    DeliveryDocumentType;
    IssuingStorageLocation;
    AllocationTable;
    AllocationTableItem;
    RetailPromotion;
    PurgConfigurableItemNumber;
    PurgDocAggrgdSubitemCategory;
    PurgExternalSortNumber;
    Batch;
    PurchasingItemIsFreeOfCharge;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    ExpectedOverallLimitAmount;
    OverallLimitAmount;
    PurContractForOverallLimit;
    PurContractItemForOverallLimit;
    PurgProdCmplncSupplierStatus;
    PurgProductMarketabilityStatus;
    PurgSafetyDataSheetStatus;
    PurgProdCmplncDngrsGoodsStatus;
    BR_MaterialOrigin;
    BR_MaterialUsage;
    BR_CFOPCategory;
    BR_NCM;
    ConsumptionTaxCtrlCode;
    BR_IsProducedInHouse;
    ProductSeasonYear;
    ProductSeason;
    ProductCollection;
    ProductTheme;
    SeasonCompletenessStatus;
    ShippingGroupRule;
    ShippingGroupNumber;
    ProductCharacteristic1;
    ProductCharacteristic2;
    ProductCharacteristic3;
    PurgDocSubitemCategory;
    DiversionStatus;
    ReferenceDocumentNumber;
    ReferenceDocumentItem;
    PurchaseOrderReferenceType;
    RefDocSchdLnNmbrForTrcblyInPO;
    ItemHasValueAddedService;
    ValAddedSrvcParentItmNumber;
    StockSegment;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type71 : String enum {
    _ = '*';
    _DeliveryAddress;
    _POItemValueAddedService;
    _PurchaseOrder;
    _PurchaseOrderInvoicingPlan;
    _PurchaseOrderItemNote;
    _PurchaseOrderItemReturn;
    _PurchaseOrderScheduleLineTP;
    _PurOrdAccountAssignment;
    _PurOrdPricingElement;
  };

  @assert.range : true
  type anonymous.type72 : String enum {
    PurchaseOrder;
    PurchaseOrder_desc = 'PurchaseOrder desc';
    PurchaseOrderItem;
    PurchaseOrderItem_desc = 'PurchaseOrderItem desc';
    PurchaseOrderCategory;
    PurchaseOrderCategory_desc = 'PurchaseOrderCategory desc';
    DocumentCurrency;
    DocumentCurrency_desc = 'DocumentCurrency desc';
    PurchasingDocumentDeletionCode;
    PurchasingDocumentDeletionCode_desc = 'PurchasingDocumentDeletionCode desc';
    MaterialGroup;
    MaterialGroup_desc = 'MaterialGroup desc';
    Material;
    Material_desc = 'Material desc';
    MaterialType;
    MaterialType_desc = 'MaterialType desc';
    SupplierMaterialNumber;
    SupplierMaterialNumber_desc = 'SupplierMaterialNumber desc';
    SupplierSubrange;
    SupplierSubrange_desc = 'SupplierSubrange desc';
    ManufacturerPartNmbr;
    ManufacturerPartNmbr_desc = 'ManufacturerPartNmbr desc';
    Manufacturer;
    Manufacturer_desc = 'Manufacturer desc';
    ManufacturerMaterial;
    ManufacturerMaterial_desc = 'ManufacturerMaterial desc';
    PurchaseOrderItemText;
    PurchaseOrderItemText_desc = 'PurchaseOrderItemText desc';
    ProductTypeCode;
    ProductTypeCode_desc = 'ProductTypeCode desc';
    CompanyCode;
    CompanyCode_desc = 'CompanyCode desc';
    Plant;
    Plant_desc = 'Plant desc';
    ManualDeliveryAddressID;
    ManualDeliveryAddressID_desc = 'ManualDeliveryAddressID desc';
    ReferenceDeliveryAddressID;
    ReferenceDeliveryAddressID_desc = 'ReferenceDeliveryAddressID desc';
    Customer;
    Customer_desc = 'Customer desc';
    Subcontractor;
    Subcontractor_desc = 'Subcontractor desc';
    SupplierIsSubcontractor;
    SupplierIsSubcontractor_desc = 'SupplierIsSubcontractor desc';
    CrossPlantConfigurableProduct;
    CrossPlantConfigurableProduct_desc = 'CrossPlantConfigurableProduct desc';
    ArticleCategory;
    ArticleCategory_desc = 'ArticleCategory desc';
    PlndOrderReplnmtElmntType;
    PlndOrderReplnmtElmntType_desc = 'PlndOrderReplnmtElmntType desc';
    ProductPurchasePointsQtyUnit;
    ProductPurchasePointsQtyUnit_desc = 'ProductPurchasePointsQtyUnit desc';
    ProductPurchasePointsQty;
    ProductPurchasePointsQty_desc = 'ProductPurchasePointsQty desc';
    StorageLocation;
    StorageLocation_desc = 'StorageLocation desc';
    PurchaseOrderQuantityUnit;
    PurchaseOrderQuantityUnit_desc = 'PurchaseOrderQuantityUnit desc';
    OrderItemQtyToBaseQtyNmrtr;
    OrderItemQtyToBaseQtyNmrtr_desc = 'OrderItemQtyToBaseQtyNmrtr desc';
    OrderItemQtyToBaseQtyDnmntr;
    OrderItemQtyToBaseQtyDnmntr_desc = 'OrderItemQtyToBaseQtyDnmntr desc';
    NetPriceQuantity;
    NetPriceQuantity_desc = 'NetPriceQuantity desc';
    IsCompletelyDelivered;
    IsCompletelyDelivered_desc = 'IsCompletelyDelivered desc';
    IsFinallyInvoiced;
    IsFinallyInvoiced_desc = 'IsFinallyInvoiced desc';
    GoodsReceiptIsExpected;
    GoodsReceiptIsExpected_desc = 'GoodsReceiptIsExpected desc';
    InvoiceIsExpected;
    InvoiceIsExpected_desc = 'InvoiceIsExpected desc';
    IsOrderAcknRqd;
    IsOrderAcknRqd_desc = 'IsOrderAcknRqd desc';
    InvoiceIsGoodsReceiptBased;
    InvoiceIsGoodsReceiptBased_desc = 'InvoiceIsGoodsReceiptBased desc';
    PurchaseContract;
    PurchaseContract_desc = 'PurchaseContract desc';
    PurchaseContractItem;
    PurchaseContractItem_desc = 'PurchaseContractItem desc';
    PurchaseRequisition;
    PurchaseRequisition_desc = 'PurchaseRequisition desc';
    PurchaseRequisitionItem;
    PurchaseRequisitionItem_desc = 'PurchaseRequisitionItem desc';
    RequirementTracking;
    RequirementTracking_desc = 'RequirementTracking desc';
    SupplierQuotation;
    SupplierQuotation_desc = 'SupplierQuotation desc';
    SupplierQuotationItem;
    SupplierQuotationItem_desc = 'SupplierQuotationItem desc';
    EvaldRcptSettlmtIsAllowed;
    EvaldRcptSettlmtIsAllowed_desc = 'EvaldRcptSettlmtIsAllowed desc';
    UnlimitedOverdeliveryIsAllowed;
    UnlimitedOverdeliveryIsAllowed_desc = 'UnlimitedOverdeliveryIsAllowed desc';
    OverdelivTolrtdLmtRatioInPct;
    OverdelivTolrtdLmtRatioInPct_desc = 'OverdelivTolrtdLmtRatioInPct desc';
    UnderdelivTolrtdLmtRatioInPct;
    UnderdelivTolrtdLmtRatioInPct_desc = 'UnderdelivTolrtdLmtRatioInPct desc';
    RequisitionerName;
    RequisitionerName_desc = 'RequisitionerName desc';
    PlannedDeliveryDurationInDays;
    PlannedDeliveryDurationInDays_desc = 'PlannedDeliveryDurationInDays desc';
    GoodsReceiptDurationInDays;
    GoodsReceiptDurationInDays_desc = 'GoodsReceiptDurationInDays desc';
    PartialDeliveryIsAllowed;
    PartialDeliveryIsAllowed_desc = 'PartialDeliveryIsAllowed desc';
    ConsumptionPosting;
    ConsumptionPosting_desc = 'ConsumptionPosting desc';
    ServicePerformer;
    ServicePerformer_desc = 'ServicePerformer desc';
    ServicePackage;
    ServicePackage_desc = 'ServicePackage desc';
    BaseUnit;
    BaseUnit_desc = 'BaseUnit desc';
    PurchaseOrderItemCategory;
    PurchaseOrderItemCategory_desc = 'PurchaseOrderItemCategory desc';
    ProfitCenter;
    ProfitCenter_desc = 'ProfitCenter desc';
    OrderPriceUnit;
    OrderPriceUnit_desc = 'OrderPriceUnit desc';
    ItemVolumeUnit;
    ItemVolumeUnit_desc = 'ItemVolumeUnit desc';
    ItemWeightUnit;
    ItemWeightUnit_desc = 'ItemWeightUnit desc';
    MultipleAcctAssgmtDistribution;
    MultipleAcctAssgmtDistribution_desc = 'MultipleAcctAssgmtDistribution desc';
    PartialInvoiceDistribution;
    PartialInvoiceDistribution_desc = 'PartialInvoiceDistribution desc';
    PricingDateControl;
    PricingDateControl_desc = 'PricingDateControl desc';
    IsStatisticalItem;
    IsStatisticalItem_desc = 'IsStatisticalItem desc';
    PurchasingParentItem;
    PurchasingParentItem_desc = 'PurchasingParentItem desc';
    GoodsReceiptLatestCreationDate;
    GoodsReceiptLatestCreationDate_desc = 'GoodsReceiptLatestCreationDate desc';
    IsReturnsItem;
    IsReturnsItem_desc = 'IsReturnsItem desc';
    PurchasingOrderReason;
    PurchasingOrderReason_desc = 'PurchasingOrderReason desc';
    IncotermsClassification;
    IncotermsClassification_desc = 'IncotermsClassification desc';
    IncotermsTransferLocation;
    IncotermsTransferLocation_desc = 'IncotermsTransferLocation desc';
    IncotermsLocation1;
    IncotermsLocation1_desc = 'IncotermsLocation1 desc';
    IncotermsLocation2;
    IncotermsLocation2_desc = 'IncotermsLocation2 desc';
    PriorSupplier;
    PriorSupplier_desc = 'PriorSupplier desc';
    InternationalArticleNumber;
    InternationalArticleNumber_desc = 'InternationalArticleNumber desc';
    IntrastatServiceCode;
    IntrastatServiceCode_desc = 'IntrastatServiceCode desc';
    CommodityCode;
    CommodityCode_desc = 'CommodityCode desc';
    MaterialFreightGroup;
    MaterialFreightGroup_desc = 'MaterialFreightGroup desc';
    DiscountInKindEligibility;
    DiscountInKindEligibility_desc = 'DiscountInKindEligibility desc';
    PurgItemIsBlockedForDelivery;
    PurgItemIsBlockedForDelivery_desc = 'PurgItemIsBlockedForDelivery desc';
    SupplierConfirmationControlKey;
    SupplierConfirmationControlKey_desc = 'SupplierConfirmationControlKey desc';
    PurgDocOrderAcknNumber;
    PurgDocOrderAcknNumber_desc = 'PurgDocOrderAcknNumber desc';
    PriceIsToBePrinted;
    PriceIsToBePrinted_desc = 'PriceIsToBePrinted desc';
    AccountAssignmentCategory;
    AccountAssignmentCategory_desc = 'AccountAssignmentCategory desc';
    PurchasingInfoRecord;
    PurchasingInfoRecord_desc = 'PurchasingInfoRecord desc';
    NetAmount;
    NetAmount_desc = 'NetAmount desc';
    GrossAmount;
    GrossAmount_desc = 'GrossAmount desc';
    EffectiveAmount;
    EffectiveAmount_desc = 'EffectiveAmount desc';
    Subtotal1Amount;
    Subtotal1Amount_desc = 'Subtotal1Amount desc';
    Subtotal2Amount;
    Subtotal2Amount_desc = 'Subtotal2Amount desc';
    Subtotal3Amount;
    Subtotal3Amount_desc = 'Subtotal3Amount desc';
    Subtotal4Amount;
    Subtotal4Amount_desc = 'Subtotal4Amount desc';
    Subtotal5Amount;
    Subtotal5Amount_desc = 'Subtotal5Amount desc';
    Subtotal6Amount;
    Subtotal6Amount_desc = 'Subtotal6Amount desc';
    OrderQuantity;
    OrderQuantity_desc = 'OrderQuantity desc';
    NetPriceAmount;
    NetPriceAmount_desc = 'NetPriceAmount desc';
    ItemVolume;
    ItemVolume_desc = 'ItemVolume desc';
    ItemGrossWeight;
    ItemGrossWeight_desc = 'ItemGrossWeight desc';
    ItemNetWeight;
    ItemNetWeight_desc = 'ItemNetWeight desc';
    OrderPriceUnitToOrderUnitNmrtr;
    OrderPriceUnitToOrderUnitNmrtr_desc = 'OrderPriceUnitToOrderUnitNmrtr desc';
    OrdPriceUnitToOrderUnitDnmntr;
    OrdPriceUnitToOrderUnitDnmntr_desc = 'OrdPriceUnitToOrderUnitDnmntr desc';
    GoodsReceiptIsNonValuated;
    GoodsReceiptIsNonValuated_desc = 'GoodsReceiptIsNonValuated desc';
    IsToBeAcceptedAtOrigin;
    IsToBeAcceptedAtOrigin_desc = 'IsToBeAcceptedAtOrigin desc';
    TaxCode;
    TaxCode_desc = 'TaxCode desc';
    TaxJurisdiction;
    TaxJurisdiction_desc = 'TaxJurisdiction desc';
    TaxCountry;
    TaxCountry_desc = 'TaxCountry desc';
    TaxDeterminationDate;
    TaxDeterminationDate_desc = 'TaxDeterminationDate desc';
    ShippingInstruction;
    ShippingInstruction_desc = 'ShippingInstruction desc';
    NonDeductibleInputTaxAmount;
    NonDeductibleInputTaxAmount_desc = 'NonDeductibleInputTaxAmount desc';
    StockType;
    StockType_desc = 'StockType desc';
    ValuationType;
    ValuationType_desc = 'ValuationType desc';
    ValuationCategory;
    ValuationCategory_desc = 'ValuationCategory desc';
    ItemIsRejectedBySupplier;
    ItemIsRejectedBySupplier_desc = 'ItemIsRejectedBySupplier desc';
    PurgDocPriceDate;
    PurgDocPriceDate_desc = 'PurgDocPriceDate desc';
    PurchasingInfoRecordUpdateCode;
    PurchasingInfoRecordUpdateCode_desc = 'PurchasingInfoRecordUpdateCode desc';
    InventorySpecialStockType;
    InventorySpecialStockType_desc = 'InventorySpecialStockType desc';
    DeliveryDocumentType;
    DeliveryDocumentType_desc = 'DeliveryDocumentType desc';
    IssuingStorageLocation;
    IssuingStorageLocation_desc = 'IssuingStorageLocation desc';
    AllocationTable;
    AllocationTable_desc = 'AllocationTable desc';
    AllocationTableItem;
    AllocationTableItem_desc = 'AllocationTableItem desc';
    RetailPromotion;
    RetailPromotion_desc = 'RetailPromotion desc';
    PurgConfigurableItemNumber;
    PurgConfigurableItemNumber_desc = 'PurgConfigurableItemNumber desc';
    PurgDocAggrgdSubitemCategory;
    PurgDocAggrgdSubitemCategory_desc = 'PurgDocAggrgdSubitemCategory desc';
    PurgExternalSortNumber;
    PurgExternalSortNumber_desc = 'PurgExternalSortNumber desc';
    Batch;
    Batch_desc = 'Batch desc';
    PurchasingItemIsFreeOfCharge;
    PurchasingItemIsFreeOfCharge_desc = 'PurchasingItemIsFreeOfCharge desc';
    DownPaymentType;
    DownPaymentType_desc = 'DownPaymentType desc';
    DownPaymentPercentageOfTotAmt;
    DownPaymentPercentageOfTotAmt_desc = 'DownPaymentPercentageOfTotAmt desc';
    DownPaymentAmount;
    DownPaymentAmount_desc = 'DownPaymentAmount desc';
    DownPaymentDueDate;
    DownPaymentDueDate_desc = 'DownPaymentDueDate desc';
    ExpectedOverallLimitAmount;
    ExpectedOverallLimitAmount_desc = 'ExpectedOverallLimitAmount desc';
    OverallLimitAmount;
    OverallLimitAmount_desc = 'OverallLimitAmount desc';
    PurContractForOverallLimit;
    PurContractForOverallLimit_desc = 'PurContractForOverallLimit desc';
    PurContractItemForOverallLimit;
    PurContractItemForOverallLimit_desc = 'PurContractItemForOverallLimit desc';
    PurgProdCmplncSupplierStatus;
    PurgProdCmplncSupplierStatus_desc = 'PurgProdCmplncSupplierStatus desc';
    PurgProductMarketabilityStatus;
    PurgProductMarketabilityStatus_desc = 'PurgProductMarketabilityStatus desc';
    PurgSafetyDataSheetStatus;
    PurgSafetyDataSheetStatus_desc = 'PurgSafetyDataSheetStatus desc';
    PurgProdCmplncDngrsGoodsStatus;
    PurgProdCmplncDngrsGoodsStatus_desc = 'PurgProdCmplncDngrsGoodsStatus desc';
    BR_MaterialOrigin;
    BR_MaterialOrigin_desc = 'BR_MaterialOrigin desc';
    BR_MaterialUsage;
    BR_MaterialUsage_desc = 'BR_MaterialUsage desc';
    BR_CFOPCategory;
    BR_CFOPCategory_desc = 'BR_CFOPCategory desc';
    BR_NCM;
    BR_NCM_desc = 'BR_NCM desc';
    ConsumptionTaxCtrlCode;
    ConsumptionTaxCtrlCode_desc = 'ConsumptionTaxCtrlCode desc';
    BR_IsProducedInHouse;
    BR_IsProducedInHouse_desc = 'BR_IsProducedInHouse desc';
    ProductSeasonYear;
    ProductSeasonYear_desc = 'ProductSeasonYear desc';
    ProductSeason;
    ProductSeason_desc = 'ProductSeason desc';
    ProductCollection;
    ProductCollection_desc = 'ProductCollection desc';
    ProductTheme;
    ProductTheme_desc = 'ProductTheme desc';
    SeasonCompletenessStatus;
    SeasonCompletenessStatus_desc = 'SeasonCompletenessStatus desc';
    ShippingGroupRule;
    ShippingGroupRule_desc = 'ShippingGroupRule desc';
    ShippingGroupNumber;
    ShippingGroupNumber_desc = 'ShippingGroupNumber desc';
    ProductCharacteristic1;
    ProductCharacteristic1_desc = 'ProductCharacteristic1 desc';
    ProductCharacteristic2;
    ProductCharacteristic2_desc = 'ProductCharacteristic2 desc';
    ProductCharacteristic3;
    ProductCharacteristic3_desc = 'ProductCharacteristic3 desc';
    PurgDocSubitemCategory;
    PurgDocSubitemCategory_desc = 'PurgDocSubitemCategory desc';
    DiversionStatus;
    DiversionStatus_desc = 'DiversionStatus desc';
    ReferenceDocumentNumber;
    ReferenceDocumentNumber_desc = 'ReferenceDocumentNumber desc';
    ReferenceDocumentItem;
    ReferenceDocumentItem_desc = 'ReferenceDocumentItem desc';
    PurchaseOrderReferenceType;
    PurchaseOrderReferenceType_desc = 'PurchaseOrderReferenceType desc';
    RefDocSchdLnNmbrForTrcblyInPO;
    RefDocSchdLnNmbrForTrcblyInPO_desc = 'RefDocSchdLnNmbrForTrcblyInPO desc';
    ItemHasValueAddedService;
    ItemHasValueAddedService_desc = 'ItemHasValueAddedService desc';
    ValAddedSrvcParentItmNumber;
    ValAddedSrvcParentItmNumber_desc = 'ValAddedSrvcParentItmNumber desc';
    StockSegment;
    StockSegment_desc = 'StockSegment desc';
    SAP__Messages;
    SAP__Messages_desc = 'SAP__Messages desc';
  };

  @assert.range : true
  type anonymous.type73 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    PurchaseOrderCategory;
    DocumentCurrency;
    PurchasingDocumentDeletionCode;
    MaterialGroup;
    Material;
    MaterialType;
    SupplierMaterialNumber;
    SupplierSubrange;
    ManufacturerPartNmbr;
    Manufacturer;
    ManufacturerMaterial;
    PurchaseOrderItemText;
    ProductTypeCode;
    CompanyCode;
    Plant;
    ManualDeliveryAddressID;
    ReferenceDeliveryAddressID;
    Customer;
    Subcontractor;
    SupplierIsSubcontractor;
    CrossPlantConfigurableProduct;
    ArticleCategory;
    PlndOrderReplnmtElmntType;
    ProductPurchasePointsQtyUnit;
    ProductPurchasePointsQty;
    StorageLocation;
    PurchaseOrderQuantityUnit;
    OrderItemQtyToBaseQtyNmrtr;
    OrderItemQtyToBaseQtyDnmntr;
    NetPriceQuantity;
    IsCompletelyDelivered;
    IsFinallyInvoiced;
    GoodsReceiptIsExpected;
    InvoiceIsExpected;
    IsOrderAcknRqd;
    InvoiceIsGoodsReceiptBased;
    PurchaseContract;
    PurchaseContractItem;
    PurchaseRequisition;
    PurchaseRequisitionItem;
    RequirementTracking;
    SupplierQuotation;
    SupplierQuotationItem;
    EvaldRcptSettlmtIsAllowed;
    UnlimitedOverdeliveryIsAllowed;
    OverdelivTolrtdLmtRatioInPct;
    UnderdelivTolrtdLmtRatioInPct;
    RequisitionerName;
    PlannedDeliveryDurationInDays;
    GoodsReceiptDurationInDays;
    PartialDeliveryIsAllowed;
    ConsumptionPosting;
    ServicePerformer;
    ServicePackage;
    BaseUnit;
    PurchaseOrderItemCategory;
    ProfitCenter;
    OrderPriceUnit;
    ItemVolumeUnit;
    ItemWeightUnit;
    MultipleAcctAssgmtDistribution;
    PartialInvoiceDistribution;
    PricingDateControl;
    IsStatisticalItem;
    PurchasingParentItem;
    GoodsReceiptLatestCreationDate;
    IsReturnsItem;
    PurchasingOrderReason;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsLocation1;
    IncotermsLocation2;
    PriorSupplier;
    InternationalArticleNumber;
    IntrastatServiceCode;
    CommodityCode;
    MaterialFreightGroup;
    DiscountInKindEligibility;
    PurgItemIsBlockedForDelivery;
    SupplierConfirmationControlKey;
    PurgDocOrderAcknNumber;
    PriceIsToBePrinted;
    AccountAssignmentCategory;
    PurchasingInfoRecord;
    NetAmount;
    GrossAmount;
    EffectiveAmount;
    Subtotal1Amount;
    Subtotal2Amount;
    Subtotal3Amount;
    Subtotal4Amount;
    Subtotal5Amount;
    Subtotal6Amount;
    OrderQuantity;
    NetPriceAmount;
    ItemVolume;
    ItemGrossWeight;
    ItemNetWeight;
    OrderPriceUnitToOrderUnitNmrtr;
    OrdPriceUnitToOrderUnitDnmntr;
    GoodsReceiptIsNonValuated;
    IsToBeAcceptedAtOrigin;
    TaxCode;
    TaxJurisdiction;
    TaxCountry;
    TaxDeterminationDate;
    ShippingInstruction;
    NonDeductibleInputTaxAmount;
    StockType;
    ValuationType;
    ValuationCategory;
    ItemIsRejectedBySupplier;
    PurgDocPriceDate;
    PurchasingInfoRecordUpdateCode;
    InventorySpecialStockType;
    DeliveryDocumentType;
    IssuingStorageLocation;
    AllocationTable;
    AllocationTableItem;
    RetailPromotion;
    PurgConfigurableItemNumber;
    PurgDocAggrgdSubitemCategory;
    PurgExternalSortNumber;
    Batch;
    PurchasingItemIsFreeOfCharge;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    ExpectedOverallLimitAmount;
    OverallLimitAmount;
    PurContractForOverallLimit;
    PurContractItemForOverallLimit;
    PurgProdCmplncSupplierStatus;
    PurgProductMarketabilityStatus;
    PurgSafetyDataSheetStatus;
    PurgProdCmplncDngrsGoodsStatus;
    BR_MaterialOrigin;
    BR_MaterialUsage;
    BR_CFOPCategory;
    BR_NCM;
    ConsumptionTaxCtrlCode;
    BR_IsProducedInHouse;
    ProductSeasonYear;
    ProductSeason;
    ProductCollection;
    ProductTheme;
    SeasonCompletenessStatus;
    ShippingGroupRule;
    ShippingGroupNumber;
    ProductCharacteristic1;
    ProductCharacteristic2;
    ProductCharacteristic3;
    PurgDocSubitemCategory;
    DiversionStatus;
    ReferenceDocumentNumber;
    ReferenceDocumentItem;
    PurchaseOrderReferenceType;
    RefDocSchdLnNmbrForTrcblyInPO;
    ItemHasValueAddedService;
    ValAddedSrvcParentItmNumber;
    StockSegment;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type74 : String enum {
    _ = '*';
    _DeliveryAddress;
    _POItemValueAddedService;
    _PurchaseOrder;
    _PurchaseOrderInvoicingPlan;
    _PurchaseOrderItemNote;
    _PurchaseOrderItemReturn;
    _PurchaseOrderScheduleLineTP;
    _PurOrdAccountAssignment;
    _PurOrdPricingElement;
  };

  @assert.range : true
  type anonymous.type75 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    PurchaseOrderCategory;
    DocumentCurrency;
    PurchasingDocumentDeletionCode;
    MaterialGroup;
    Material;
    MaterialType;
    SupplierMaterialNumber;
    SupplierSubrange;
    ManufacturerPartNmbr;
    Manufacturer;
    ManufacturerMaterial;
    PurchaseOrderItemText;
    ProductTypeCode;
    CompanyCode;
    Plant;
    ManualDeliveryAddressID;
    ReferenceDeliveryAddressID;
    Customer;
    Subcontractor;
    SupplierIsSubcontractor;
    CrossPlantConfigurableProduct;
    ArticleCategory;
    PlndOrderReplnmtElmntType;
    ProductPurchasePointsQtyUnit;
    ProductPurchasePointsQty;
    StorageLocation;
    PurchaseOrderQuantityUnit;
    OrderItemQtyToBaseQtyNmrtr;
    OrderItemQtyToBaseQtyDnmntr;
    NetPriceQuantity;
    IsCompletelyDelivered;
    IsFinallyInvoiced;
    GoodsReceiptIsExpected;
    InvoiceIsExpected;
    IsOrderAcknRqd;
    InvoiceIsGoodsReceiptBased;
    PurchaseContract;
    PurchaseContractItem;
    PurchaseRequisition;
    PurchaseRequisitionItem;
    RequirementTracking;
    SupplierQuotation;
    SupplierQuotationItem;
    EvaldRcptSettlmtIsAllowed;
    UnlimitedOverdeliveryIsAllowed;
    OverdelivTolrtdLmtRatioInPct;
    UnderdelivTolrtdLmtRatioInPct;
    RequisitionerName;
    PlannedDeliveryDurationInDays;
    GoodsReceiptDurationInDays;
    PartialDeliveryIsAllowed;
    ConsumptionPosting;
    ServicePerformer;
    ServicePackage;
    BaseUnit;
    PurchaseOrderItemCategory;
    ProfitCenter;
    OrderPriceUnit;
    ItemVolumeUnit;
    ItemWeightUnit;
    MultipleAcctAssgmtDistribution;
    PartialInvoiceDistribution;
    PricingDateControl;
    IsStatisticalItem;
    PurchasingParentItem;
    GoodsReceiptLatestCreationDate;
    IsReturnsItem;
    PurchasingOrderReason;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsLocation1;
    IncotermsLocation2;
    PriorSupplier;
    InternationalArticleNumber;
    IntrastatServiceCode;
    CommodityCode;
    MaterialFreightGroup;
    DiscountInKindEligibility;
    PurgItemIsBlockedForDelivery;
    SupplierConfirmationControlKey;
    PurgDocOrderAcknNumber;
    PriceIsToBePrinted;
    AccountAssignmentCategory;
    PurchasingInfoRecord;
    NetAmount;
    GrossAmount;
    EffectiveAmount;
    Subtotal1Amount;
    Subtotal2Amount;
    Subtotal3Amount;
    Subtotal4Amount;
    Subtotal5Amount;
    Subtotal6Amount;
    OrderQuantity;
    NetPriceAmount;
    ItemVolume;
    ItemGrossWeight;
    ItemNetWeight;
    OrderPriceUnitToOrderUnitNmrtr;
    OrdPriceUnitToOrderUnitDnmntr;
    GoodsReceiptIsNonValuated;
    IsToBeAcceptedAtOrigin;
    TaxCode;
    TaxJurisdiction;
    TaxCountry;
    TaxDeterminationDate;
    ShippingInstruction;
    NonDeductibleInputTaxAmount;
    StockType;
    ValuationType;
    ValuationCategory;
    ItemIsRejectedBySupplier;
    PurgDocPriceDate;
    PurchasingInfoRecordUpdateCode;
    InventorySpecialStockType;
    DeliveryDocumentType;
    IssuingStorageLocation;
    AllocationTable;
    AllocationTableItem;
    RetailPromotion;
    PurgConfigurableItemNumber;
    PurgDocAggrgdSubitemCategory;
    PurgExternalSortNumber;
    Batch;
    PurchasingItemIsFreeOfCharge;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    ExpectedOverallLimitAmount;
    OverallLimitAmount;
    PurContractForOverallLimit;
    PurContractItemForOverallLimit;
    PurgProdCmplncSupplierStatus;
    PurgProductMarketabilityStatus;
    PurgSafetyDataSheetStatus;
    PurgProdCmplncDngrsGoodsStatus;
    BR_MaterialOrigin;
    BR_MaterialUsage;
    BR_CFOPCategory;
    BR_NCM;
    ConsumptionTaxCtrlCode;
    BR_IsProducedInHouse;
    ProductSeasonYear;
    ProductSeason;
    ProductCollection;
    ProductTheme;
    SeasonCompletenessStatus;
    ShippingGroupRule;
    ShippingGroupNumber;
    ProductCharacteristic1;
    ProductCharacteristic2;
    ProductCharacteristic3;
    PurgDocSubitemCategory;
    DiversionStatus;
    ReferenceDocumentNumber;
    ReferenceDocumentItem;
    PurchaseOrderReferenceType;
    RefDocSchdLnNmbrForTrcblyInPO;
    ItemHasValueAddedService;
    ValAddedSrvcParentItmNumber;
    StockSegment;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type76 : String enum {
    _ = '*';
    _DeliveryAddress;
    _POItemValueAddedService;
    _PurchaseOrder;
    _PurchaseOrderInvoicingPlan;
    _PurchaseOrderItemNote;
    _PurchaseOrderItemReturn;
    _PurchaseOrderScheduleLineTP;
    _PurOrdAccountAssignment;
    _PurOrdPricingElement;
  };

  @assert.range : true
  type anonymous.type77 : String enum {
    PurchaseOrder;
    PurchaseOrder_desc = 'PurchaseOrder desc';
    PurchaseOrderItem;
    PurchaseOrderItem_desc = 'PurchaseOrderItem desc';
    ValueAddedServiceType;
    ValueAddedServiceType_desc = 'ValueAddedServiceType desc';
    ValueAddedSubServiceType;
    ValueAddedSubServiceType_desc = 'ValueAddedSubServiceType desc';
    ValueAddedServiceProduct;
    ValueAddedServiceProduct_desc = 'ValueAddedServiceProduct desc';
    ValAddedSrvcHasToBeOrdered;
    ValAddedSrvcHasToBeOrdered_desc = 'ValAddedSrvcHasToBeOrdered desc';
    ValAddedSrvcIncrement;
    ValAddedSrvcIncrement_desc = 'ValAddedSrvcIncrement desc';
    ValueAddedServiceChargeCode;
    ValueAddedServiceChargeCode_desc = 'ValueAddedServiceChargeCode desc';
    ValAddedSrvcIsCreatedManually;
    ValAddedSrvcIsCreatedManually_desc = 'ValAddedSrvcIsCreatedManually desc';
    ValueAddedServiceDeletionCode;
    ValueAddedServiceDeletionCode_desc = 'ValueAddedServiceDeletionCode desc';
    ValAddedSrvcItemNumberInMM;
    ValAddedSrvcItemNumberInMM_desc = 'ValAddedSrvcItemNumberInMM desc';
    ValueAddedServiceText1;
    ValueAddedServiceText1_desc = 'ValueAddedServiceText1 desc';
    ValueAddedServiceText2;
    ValueAddedServiceText2_desc = 'ValueAddedServiceText2 desc';
    ValueAddedServiceText3;
    ValueAddedServiceText3_desc = 'ValueAddedServiceText3 desc';
    ValAddedSrvcTransactionNumber;
    ValAddedSrvcTransactionNumber_desc = 'ValAddedSrvcTransactionNumber desc';
    ValAddedSrvcItemGroup;
    ValAddedSrvcItemGroup_desc = 'ValAddedSrvcItemGroup desc';
    ValAddedSrvcItemNumber;
    ValAddedSrvcItemNumber_desc = 'ValAddedSrvcItemNumber desc';
    SAP__Messages;
    SAP__Messages_desc = 'SAP__Messages desc';
  };

  @assert.range : true
  type anonymous.type78 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    ValueAddedServiceType;
    ValueAddedSubServiceType;
    ValueAddedServiceProduct;
    ValAddedSrvcHasToBeOrdered;
    ValAddedSrvcIncrement;
    ValueAddedServiceChargeCode;
    ValAddedSrvcIsCreatedManually;
    ValueAddedServiceDeletionCode;
    ValAddedSrvcItemNumberInMM;
    ValueAddedServiceText1;
    ValueAddedServiceText2;
    ValueAddedServiceText3;
    ValueAddedServiceLongText;
    ValAddedSrvcTransactionNumber;
    ValAddedSrvcItemGroup;
    ValAddedSrvcItemNumber;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type79 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItem;
  };

  @assert.range : true
  type anonymous.type80 : String enum {
    PurchaseOrder;
    PurchaseOrderType;
    PurchaseOrderSubtype;
    PurchasingDocumentOrigin;
    PurchasingDocumentProcessCode;
    CreatedByUser;
    CreationDate;
    PurchaseOrderDate;
    LastChangeDateTime;
    ValidityStartDate;
    ValidityEndDate;
    Language;
    PurchaseOrderDeletionCode;
    ReleaseIsNotCompleted;
    PurchasingCompletenessStatus;
    PurchasingProcessingStatus;
    PurgReleaseSequenceStatus;
    ReleaseCode;
    PurchasingReleaseStrategy;
    PurgReasonForDocCancellation;
    CompanyCode;
    PurchasingOrganization;
    PurchasingGroup;
    Supplier;
    ManualSupplierAddressID;
    SupplierAddressID;
    SupplierRespSalesPersonName;
    SupplierPhoneNumber;
    SupplyingSupplier;
    SupplyingPlant;
    InvoicingParty;
    Customer;
    PurchaseContract;
    SupplierQuotationExternalID;
    QuotationSubmissionDate;
    ItemNumberIntervalForSubItems;
    PaymentTerms;
    CashDiscount1Days;
    CashDiscount2Days;
    NetPaymentDays;
    CashDiscount1Percent;
    CashDiscount2Percent;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsVersion;
    IncotermsLocation1;
    IncotermsLocation2;
    IsIntrastatReportingRelevant;
    IsIntrastatReportingExcluded;
    CorrespncExternalReference;
    CorrespncInternalReference;
    PricingDocument;
    PricingProcedure;
    DocumentCurrency;
    ExchangeRate;
    ExchangeRateIsFixed;
    TaxReturnCountry;
    VATRegistrationCountry;
    PurgAggrgdProdCmplncSuplrSts;
    PurgAggrgdProdMarketabilitySts;
    PurgAggrgdSftyDataSheetStatus;
    PurgProdCmplncTotDngrsGoodsSts;
    PurchasingCollectiveNumber;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type81 : String enum {
    _ = '*';
    _PurchaseOrderItem;
    _PurchaseOrderNote;
    _PurchaseOrderPartner;
    _SupplierAddress;
  };

  @assert.range : true
  type anonymous.type82 : String enum {
    PurchaseOrder;
    PurchaseOrder_desc = 'PurchaseOrder desc';
    PurchaseOrderItem;
    PurchaseOrderItem_desc = 'PurchaseOrderItem desc';
    InvoicingPlan;
    InvoicingPlan_desc = 'InvoicingPlan desc';
    InvoicingPlanType;
    InvoicingPlanType_desc = 'InvoicingPlanType desc';
    InvoicingPlanStartDate;
    InvoicingPlanStartDate_desc = 'InvoicingPlanStartDate desc';
    InvoicingPlanEndDate;
    InvoicingPlanEndDate_desc = 'InvoicingPlanEndDate desc';
    InvoicingPlanNextInvcDateRule;
    InvoicingPlanNextInvcDateRule_desc = 'InvoicingPlanNextInvcDateRule desc';
    PurchasingOrganization;
    PurchasingOrganization_desc = 'PurchasingOrganization desc';
    PurchasingGroup;
    PurchasingGroup_desc = 'PurchasingGroup desc';
    PurchaseOrderType;
    PurchaseOrderType_desc = 'PurchaseOrderType desc';
    Plant;
    Plant_desc = 'Plant desc';
    SAP__Messages;
    SAP__Messages_desc = 'SAP__Messages desc';
  };

  @assert.range : true
  type anonymous.type83 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    InvoicingPlan;
    InvoicingPlanType;
    InvoicingPlanStartDate;
    InvoicingPlanEndDate;
    InvoicingPlanNextInvcDateRule;
    PurchasingOrganization;
    PurchasingGroup;
    PurchaseOrderType;
    Plant;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type84 : String enum {
    _ = '*';
    _POInvoicingPlanItem;
    _PurchaseOrder;
    _PurchaseOrderItem;
  };

  @assert.range : true
  type anonymous.type85 : String enum {
    PurchaseOrder;
    PurchaseOrder_desc = 'PurchaseOrder desc';
    PurchaseOrderItem;
    PurchaseOrderItem_desc = 'PurchaseOrderItem desc';
    TextObjectType;
    TextObjectType_desc = 'TextObjectType desc';
    Language;
    Language_desc = 'Language desc';
    PurchaseOrderItemUniqueID;
    PurchaseOrderItemUniqueID_desc = 'PurchaseOrderItemUniqueID desc';
  };

  @assert.range : true
  type anonymous.type86 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    TextObjectType;
    Language;
    PlainLongText;
    PurchaseOrderItemUniqueID;
  };

  @assert.range : true
  type anonymous.type87 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItem;
  };

  @assert.range : true
  type anonymous.type88 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    PurchaseOrderItemUniqueID;
    Plant;
    ReturnsFollowUpActivity;
    ItemIsRejectedBySupplier;
    SupplierRetMatlAuthzn;
    SuplrRetMatlAuthznIsRequired;
    ReplacementMaterialIsRequested;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type89 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItem;
    _PurOrdItmRetProcNxtPlant;
  };

  @assert.range : true
  type anonymous.type90 : String enum {
    PurchaseOrder;
    PurchaseOrder_desc = 'PurchaseOrder desc';
    PurchaseOrderItem;
    PurchaseOrderItem_desc = 'PurchaseOrderItem desc';
    ScheduleLine;
    ScheduleLine_desc = 'ScheduleLine desc';
    ScheduleLineDeliveryDate;
    ScheduleLineDeliveryDate_desc = 'ScheduleLineDeliveryDate desc';
    SchedLineStscDeliveryDate;
    SchedLineStscDeliveryDate_desc = 'SchedLineStscDeliveryDate desc';
    PerformancePeriodStartDate;
    PerformancePeriodStartDate_desc = 'PerformancePeriodStartDate desc';
    PerformancePeriodEndDate;
    PerformancePeriodEndDate_desc = 'PerformancePeriodEndDate desc';
    ScheduleLineDeliveryTime;
    ScheduleLineDeliveryTime_desc = 'ScheduleLineDeliveryTime desc';
    Batch;
    Batch_desc = 'Batch desc';
    BatchBySupplier;
    BatchBySupplier_desc = 'BatchBySupplier desc';
    ScheduleLineOrderQuantity;
    ScheduleLineOrderQuantity_desc = 'ScheduleLineOrderQuantity desc';
    OpenPurchaseOrderQuantity;
    OpenPurchaseOrderQuantity_desc = 'OpenPurchaseOrderQuantity desc';
    PurchaseOrderQuantityUnit;
    PurchaseOrderQuantityUnit_desc = 'PurchaseOrderQuantityUnit desc';
    Currency;
    Currency_desc = 'Currency desc';
    PurchaseRequisition;
    PurchaseRequisition_desc = 'PurchaseRequisition desc';
    PurchaseRequisitionItem;
    PurchaseRequisitionItem_desc = 'PurchaseRequisitionItem desc';
    DelivDateCategory;
    DelivDateCategory_desc = 'DelivDateCategory desc';
    ScheduleLineOrderDate;
    ScheduleLineOrderDate_desc = 'ScheduleLineOrderDate desc';
    ProductAvailabilityDate;
    ProductAvailabilityDate_desc = 'ProductAvailabilityDate desc';
    LoadingDate;
    LoadingDate_desc = 'LoadingDate desc';
    LoadingTime;
    LoadingTime_desc = 'LoadingTime desc';
    TransportationPlanningDate;
    TransportationPlanningDate_desc = 'TransportationPlanningDate desc';
    TransportationPlanningTime;
    TransportationPlanningTime_desc = 'TransportationPlanningTime desc';
    GoodsIssueDate;
    GoodsIssueDate_desc = 'GoodsIssueDate desc';
    GoodsIssueTime;
    GoodsIssueTime_desc = 'GoodsIssueTime desc';
    RouteSchedule;
    RouteSchedule_desc = 'RouteSchedule desc';
    ProductAvailabilityTime;
    ProductAvailabilityTime_desc = 'ProductAvailabilityTime desc';
    SAP__Messages;
    SAP__Messages_desc = 'SAP__Messages desc';
  };

  @assert.range : true
  type anonymous.type91 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    ScheduleLine;
    ScheduleLineDeliveryDate;
    SchedLineStscDeliveryDate;
    PerformancePeriodStartDate;
    PerformancePeriodEndDate;
    ScheduleLineDeliveryTime;
    Batch;
    BatchBySupplier;
    ScheduleLineOrderQuantity;
    OpenPurchaseOrderQuantity;
    PurchaseOrderQuantityUnit;
    Currency;
    PurchaseRequisition;
    PurchaseRequisitionItem;
    DelivDateCategory;
    ScheduleLineOrderDate;
    ProductAvailabilityDate;
    LoadingDate;
    LoadingTime;
    TransportationPlanningDate;
    TransportationPlanningTime;
    GoodsIssueDate;
    GoodsIssueTime;
    RouteSchedule;
    ProductAvailabilityTime;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type92 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItem;
    _SubcontractingComponent;
  };

  @assert.range : true
  type anonymous.type93 : String enum {
    PurchaseOrder;
    PurchaseOrder_desc = 'PurchaseOrder desc';
    PurchaseOrderItem;
    PurchaseOrderItem_desc = 'PurchaseOrderItem desc';
    AccountAssignmentNumber;
    AccountAssignmentNumber_desc = 'AccountAssignmentNumber desc';
    CostCenter;
    CostCenter_desc = 'CostCenter desc';
    MasterFixedAsset;
    MasterFixedAsset_desc = 'MasterFixedAsset desc';
    ProjectNetwork;
    ProjectNetwork_desc = 'ProjectNetwork desc';
    NetworkActivity;
    NetworkActivity_desc = 'NetworkActivity desc';
    OrderQuantityUnit;
    OrderQuantityUnit_desc = 'OrderQuantityUnit desc';
    Quantity;
    Quantity_desc = 'Quantity desc';
    MultipleAcctAssgmtDistrPercent;
    MultipleAcctAssgmtDistrPercent_desc = 'MultipleAcctAssgmtDistrPercent desc';
    DocumentCurrency;
    DocumentCurrency_desc = 'DocumentCurrency desc';
    PurgDocNetAmount;
    PurgDocNetAmount_desc = 'PurgDocNetAmount desc';
    IsDeleted;
    IsDeleted_desc = 'IsDeleted desc';
    GLAccount;
    GLAccount_desc = 'GLAccount desc';
    BusinessArea;
    BusinessArea_desc = 'BusinessArea desc';
    SalesOrder;
    SalesOrder_desc = 'SalesOrder desc';
    SalesOrderItem;
    SalesOrderItem_desc = 'SalesOrderItem desc';
    SalesOrderScheduleLine;
    SalesOrderScheduleLine_desc = 'SalesOrderScheduleLine desc';
    FixedAsset;
    FixedAsset_desc = 'FixedAsset desc';
    OrderID;
    OrderID_desc = 'OrderID desc';
    UnloadingPointName;
    UnloadingPointName_desc = 'UnloadingPointName desc';
    ControllingArea;
    ControllingArea_desc = 'ControllingArea desc';
    CostObject;
    CostObject_desc = 'CostObject desc';
    ProfitCenter;
    ProfitCenter_desc = 'ProfitCenter desc';
    WBSElementInternalID;
    WBSElementInternalID_desc = 'WBSElementInternalID desc';
    WBSElementExternalID;
    WBSElementExternalID_desc = 'WBSElementExternalID desc';
    ProjectNetworkInternalID;
    ProjectNetworkInternalID_desc = 'ProjectNetworkInternalID desc';
    CommitmentItemShortID;
    CommitmentItemShortID_desc = 'CommitmentItemShortID desc';
    FundsCenter;
    FundsCenter_desc = 'FundsCenter desc';
    Fund;
    Fund_desc = 'Fund desc';
    FunctionalArea;
    FunctionalArea_desc = 'FunctionalArea desc';
    GoodsRecipientName;
    GoodsRecipientName_desc = 'GoodsRecipientName desc';
    IsFinallyInvoiced;
    IsFinallyInvoiced_desc = 'IsFinallyInvoiced desc';
    NetworkActivityInternalID;
    NetworkActivityInternalID_desc = 'NetworkActivityInternalID desc';
    PartnerAccountNumber;
    PartnerAccountNumber_desc = 'PartnerAccountNumber desc';
    JointVentureRecoveryCode;
    JointVentureRecoveryCode_desc = 'JointVentureRecoveryCode desc';
    SettlementReferenceDate;
    SettlementReferenceDate_desc = 'SettlementReferenceDate desc';
    OrderInternalID;
    OrderInternalID_desc = 'OrderInternalID desc';
    OrderIntBillOfOperationsItem;
    OrderIntBillOfOperationsItem_desc = 'OrderIntBillOfOperationsItem desc';
    TaxCode;
    TaxCode_desc = 'TaxCode desc';
    TaxJurisdiction;
    TaxJurisdiction_desc = 'TaxJurisdiction desc';
    NonDeductibleInputTaxAmount;
    NonDeductibleInputTaxAmount_desc = 'NonDeductibleInputTaxAmount desc';
    CostCtrActivityType;
    CostCtrActivityType_desc = 'CostCtrActivityType desc';
    BusinessProcess;
    BusinessProcess_desc = 'BusinessProcess desc';
    GrantID;
    GrantID_desc = 'GrantID desc';
    BudgetPeriod;
    BudgetPeriod_desc = 'BudgetPeriod desc';
    EarmarkedFundsDocument;
    EarmarkedFundsDocument_desc = 'EarmarkedFundsDocument desc';
    EarmarkedFundsDocumentItem;
    EarmarkedFundsDocumentItem_desc = 'EarmarkedFundsDocumentItem desc';
    ValidityDate;
    ValidityDate_desc = 'ValidityDate desc';
    ChartOfAccounts;
    ChartOfAccounts_desc = 'ChartOfAccounts desc';
    ServiceDocumentType;
    ServiceDocumentType_desc = 'ServiceDocumentType desc';
    ServiceDocument;
    ServiceDocument_desc = 'ServiceDocument desc';
    ServiceDocumentItem;
    ServiceDocumentItem_desc = 'ServiceDocumentItem desc';
    CreationDate;
    CreationDate_desc = 'CreationDate desc';
    IsAcctLineFinal;
    IsAcctLineFinal_desc = 'IsAcctLineFinal desc';
    AcctLineFinalReason;
    AcctLineFinalReason_desc = 'AcctLineFinalReason desc';
    CompanyCode;
    CompanyCode_desc = 'CompanyCode desc';
    SAP__Messages;
    SAP__Messages_desc = 'SAP__Messages desc';
  };

  @assert.range : true
  type anonymous.type94 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    AccountAssignmentNumber;
    CostCenter;
    MasterFixedAsset;
    ProjectNetwork;
    NetworkActivity;
    OrderQuantityUnit;
    Quantity;
    MultipleAcctAssgmtDistrPercent;
    DocumentCurrency;
    PurgDocNetAmount;
    IsDeleted;
    GLAccount;
    BusinessArea;
    SalesOrder;
    SalesOrderItem;
    SalesOrderScheduleLine;
    FixedAsset;
    OrderID;
    UnloadingPointName;
    ControllingArea;
    CostObject;
    ProfitCenter;
    WBSElementInternalID;
    WBSElementExternalID;
    ProjectNetworkInternalID;
    CommitmentItemShortID;
    FundsCenter;
    Fund;
    FunctionalArea;
    GoodsRecipientName;
    IsFinallyInvoiced;
    NetworkActivityInternalID;
    PartnerAccountNumber;
    JointVentureRecoveryCode;
    SettlementReferenceDate;
    OrderInternalID;
    OrderIntBillOfOperationsItem;
    TaxCode;
    TaxJurisdiction;
    NonDeductibleInputTaxAmount;
    CostCtrActivityType;
    BusinessProcess;
    GrantID;
    BudgetPeriod;
    EarmarkedFundsDocument;
    EarmarkedFundsDocumentItem;
    ValidityDate;
    ChartOfAccounts;
    ServiceDocumentType;
    ServiceDocument;
    ServiceDocumentItem;
    CreationDate;
    IsAcctLineFinal;
    AcctLineFinalReason;
    CompanyCode;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type95 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItem;
  };

  @assert.range : true
  type anonymous.type96 : String enum {
    PurchaseOrder;
    PurchaseOrder_desc = 'PurchaseOrder desc';
    PurchaseOrderItem;
    PurchaseOrderItem_desc = 'PurchaseOrderItem desc';
    PricingDocument;
    PricingDocument_desc = 'PricingDocument desc';
    PricingDocumentItem;
    PricingDocumentItem_desc = 'PricingDocumentItem desc';
    PricingProcedureStep;
    PricingProcedureStep_desc = 'PricingProcedureStep desc';
    PricingProcedureCounter;
    PricingProcedureCounter_desc = 'PricingProcedureCounter desc';
    ConditionApplication;
    ConditionApplication_desc = 'ConditionApplication desc';
    ConditionType;
    ConditionType_desc = 'ConditionType desc';
    PriceConditionDeterminationDte;
    PriceConditionDeterminationDte_desc = 'PriceConditionDeterminationDte desc';
    ConditionCalculationType;
    ConditionCalculationType_desc = 'ConditionCalculationType desc';
    ConditionBaseAmount;
    ConditionBaseAmount_desc = 'ConditionBaseAmount desc';
    ConditionBaseValue;
    ConditionBaseValue_desc = 'ConditionBaseValue desc';
    ConditionRateAmount;
    ConditionRateAmount_desc = 'ConditionRateAmount desc';
    ConditionRateRatio;
    ConditionRateRatio_desc = 'ConditionRateRatio desc';
    ConditionRateRatioUnit;
    ConditionRateRatioUnit_desc = 'ConditionRateRatioUnit desc';
    ConditionCurrency;
    ConditionCurrency_desc = 'ConditionCurrency desc';
    PriceDetnExchangeRate;
    PriceDetnExchangeRate_desc = 'PriceDetnExchangeRate desc';
    ConditionQuantity;
    ConditionQuantity_desc = 'ConditionQuantity desc';
    ConditionQuantityUnit;
    ConditionQuantityUnit_desc = 'ConditionQuantityUnit desc';
    ConditionToBaseQtyNmrtr;
    ConditionToBaseQtyNmrtr_desc = 'ConditionToBaseQtyNmrtr desc';
    ConditionToBaseQtyDnmntr;
    ConditionToBaseQtyDnmntr_desc = 'ConditionToBaseQtyDnmntr desc';
    ConditionCategory;
    ConditionCategory_desc = 'ConditionCategory desc';
    ConditionIsForStatistics;
    ConditionIsForStatistics_desc = 'ConditionIsForStatistics desc';
    PricingScaleType;
    PricingScaleType_desc = 'PricingScaleType desc';
    IsRelevantForAccrual;
    IsRelevantForAccrual_desc = 'IsRelevantForAccrual desc';
    CndnIsRelevantForInvoiceList;
    CndnIsRelevantForInvoiceList_desc = 'CndnIsRelevantForInvoiceList desc';
    ConditionOrigin;
    ConditionOrigin_desc = 'ConditionOrigin desc';
    IsGroupCondition;
    IsGroupCondition_desc = 'IsGroupCondition desc';
    AccessNumberOfAccessSequence;
    AccessNumberOfAccessSequence_desc = 'AccessNumberOfAccessSequence desc';
    ConditionRecord;
    ConditionRecord_desc = 'ConditionRecord desc';
    ConditionSequentialNumber;
    ConditionSequentialNumber_desc = 'ConditionSequentialNumber desc';
    AccountKeyForGLAccount;
    AccountKeyForGLAccount_desc = 'AccountKeyForGLAccount desc';
    GLAccount;
    GLAccount_desc = 'GLAccount desc';
    TaxCode;
    TaxCode_desc = 'TaxCode desc';
    AcctKeyForAccrualsGLAccount;
    AcctKeyForAccrualsGLAccount_desc = 'AcctKeyForAccrualsGLAccount desc';
    AccrualsGLAccount;
    AccrualsGLAccount_desc = 'AccrualsGLAccount desc';
    WithholdingTaxCode;
    WithholdingTaxCode_desc = 'WithholdingTaxCode desc';
    FreightSupplier;
    FreightSupplier_desc = 'FreightSupplier desc';
    CndnRoundingOffDiffAmount;
    CndnRoundingOffDiffAmount_desc = 'CndnRoundingOffDiffAmount desc';
    ConditionAmount;
    ConditionAmount_desc = 'ConditionAmount desc';
    TransactionCurrency;
    TransactionCurrency_desc = 'TransactionCurrency desc';
    ConditionControl;
    ConditionControl_desc = 'ConditionControl desc';
    ConditionInactiveReason;
    ConditionInactiveReason_desc = 'ConditionInactiveReason desc';
    ConditionClass;
    ConditionClass_desc = 'ConditionClass desc';
    PrcgProcedureCounterForHeader;
    PrcgProcedureCounterForHeader_desc = 'PrcgProcedureCounterForHeader desc';
    FactorForConditionBasisValue;
    FactorForConditionBasisValue_desc = 'FactorForConditionBasisValue desc';
    StructureCondition;
    StructureCondition_desc = 'StructureCondition desc';
    PeriodFactorForCndnBasisValue;
    PeriodFactorForCndnBasisValue_desc = 'PeriodFactorForCndnBasisValue desc';
    PricingScaleBasis;
    PricingScaleBasis_desc = 'PricingScaleBasis desc';
    ConditionScaleBasisValue;
    ConditionScaleBasisValue_desc = 'ConditionScaleBasisValue desc';
    ConditionScaleBasisUnit;
    ConditionScaleBasisUnit_desc = 'ConditionScaleBasisUnit desc';
    ConditionScaleBasisCurrency;
    ConditionScaleBasisCurrency_desc = 'ConditionScaleBasisCurrency desc';
    ConditionAlternativeCurrency;
    ConditionAlternativeCurrency_desc = 'ConditionAlternativeCurrency desc';
    ConditionAmountInLocalCrcy;
    ConditionAmountInLocalCrcy_desc = 'ConditionAmountInLocalCrcy desc';
    CndnIsRelevantForIntcoBilling;
    CndnIsRelevantForIntcoBilling_desc = 'CndnIsRelevantForIntcoBilling desc';
    ConditionIsManuallyChanged;
    ConditionIsManuallyChanged_desc = 'ConditionIsManuallyChanged desc';
    BillingPriceSource;
    BillingPriceSource_desc = 'BillingPriceSource desc';
    TaxJurisdictionLevel;
    TaxJurisdictionLevel_desc = 'TaxJurisdictionLevel desc';
    ConditionByteSequence;
    ConditionByteSequence_desc = 'ConditionByteSequence desc';
    CndnIsRelevantForLimitValue;
    CndnIsRelevantForLimitValue_desc = 'CndnIsRelevantForLimitValue desc';
    ConditionBasisLimitExceeded;
    ConditionBasisLimitExceeded_desc = 'ConditionBasisLimitExceeded desc';
    ConditionAmountLimitExceeded;
    ConditionAmountLimitExceeded_desc = 'ConditionAmountLimitExceeded desc';
    CumulatedConditionBasisValue;
    CumulatedConditionBasisValue_desc = 'CumulatedConditionBasisValue desc';
    CustomerRebateRecipient;
    CustomerRebateRecipient_desc = 'CustomerRebateRecipient desc';
    ConditionIsForConfiguration;
    ConditionIsForConfiguration_desc = 'ConditionIsForConfiguration desc';
    VariantCondition;
    VariantCondition_desc = 'VariantCondition desc';
    ConditionAcctAssgmtRelevance;
    ConditionAcctAssgmtRelevance_desc = 'ConditionAcctAssgmtRelevance desc';
    ConditionMatrixMaintRelevance;
    ConditionMatrixMaintRelevance_desc = 'ConditionMatrixMaintRelevance desc';
    ConfigblParametersAndFormulas;
    ConfigblParametersAndFormulas_desc = 'ConfigblParametersAndFormulas desc';
    ConditionAdjustedQuantity;
    ConditionAdjustedQuantity_desc = 'ConditionAdjustedQuantity desc';
    ConditionTypeName;
    ConditionTypeName_desc = 'ConditionTypeName desc';
    ConditionBaseValueIntlUnit;
    ConditionBaseValueIntlUnit_desc = 'ConditionBaseValueIntlUnit desc';
    ConditionBaseValueUnit;
    ConditionBaseValueUnit_desc = 'ConditionBaseValueUnit desc';
    ConditionRateValueIntlUnit;
    ConditionRateValueIntlUnit_desc = 'ConditionRateValueIntlUnit desc';
    ConditionRateValueUnit;
    ConditionRateValueUnit_desc = 'ConditionRateValueUnit desc';
    TaxCodeName;
    TaxCodeName_desc = 'TaxCodeName desc';
    ConditionIsDeletable;
    ConditionIsDeletable_desc = 'ConditionIsDeletable desc';
    PricingProcedure;
    PricingProcedure_desc = 'PricingProcedure desc';
    SuperordinateDocument;
    SuperordinateDocument_desc = 'SuperordinateDocument desc';
    SuperordinateDocumentItem;
    SuperordinateDocumentItem_desc = 'SuperordinateDocumentItem desc';
    SAP__Messages;
    SAP__Messages_desc = 'SAP__Messages desc';
  };

  @assert.range : true
  type anonymous.type97 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    PricingDocument;
    PricingDocumentItem;
    PricingProcedureStep;
    PricingProcedureCounter;
    ConditionApplication;
    ConditionType;
    PriceConditionDeterminationDte;
    ConditionCalculationType;
    ConditionBaseAmount;
    ConditionBaseValue;
    ConditionRateAmount;
    ConditionRateRatio;
    ConditionRateRatioUnit;
    ConditionCurrency;
    PriceDetnExchangeRate;
    ConditionQuantity;
    ConditionQuantityUnit;
    ConditionToBaseQtyNmrtr;
    ConditionToBaseQtyDnmntr;
    ConditionCategory;
    ConditionIsForStatistics;
    PricingScaleType;
    IsRelevantForAccrual;
    CndnIsRelevantForInvoiceList;
    ConditionOrigin;
    IsGroupCondition;
    AccessNumberOfAccessSequence;
    ConditionRecord;
    ConditionSequentialNumber;
    AccountKeyForGLAccount;
    GLAccount;
    TaxCode;
    AcctKeyForAccrualsGLAccount;
    AccrualsGLAccount;
    WithholdingTaxCode;
    FreightSupplier;
    CndnRoundingOffDiffAmount;
    ConditionAmount;
    TransactionCurrency;
    ConditionControl;
    ConditionInactiveReason;
    ConditionClass;
    PrcgProcedureCounterForHeader;
    FactorForConditionBasisValue;
    StructureCondition;
    PeriodFactorForCndnBasisValue;
    PricingScaleBasis;
    ConditionScaleBasisValue;
    ConditionScaleBasisUnit;
    ConditionScaleBasisCurrency;
    ConditionAlternativeCurrency;
    ConditionAmountInLocalCrcy;
    CndnIsRelevantForIntcoBilling;
    ConditionIsManuallyChanged;
    BillingPriceSource;
    TaxJurisdictionLevel;
    ConditionByteSequence;
    CndnIsRelevantForLimitValue;
    ConditionBasisLimitExceeded;
    ConditionAmountLimitExceeded;
    CumulatedConditionBasisValue;
    CustomerRebateRecipient;
    ConditionIsForConfiguration;
    VariantCondition;
    ConditionAcctAssgmtRelevance;
    ConditionMatrixMaintRelevance;
    ConfigblParametersAndFormulas;
    ConditionAdjustedQuantity;
    ConditionTypeName;
    ConditionBaseValueIntlUnit;
    ConditionBaseValueUnit;
    ConditionRateValueIntlUnit;
    ConditionRateValueUnit;
    TaxCodeName;
    ConditionIsDeletable;
    PricingProcedure;
    SuperordinateDocument;
    SuperordinateDocumentItem;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type98 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItem;
  };

  @assert.range : true
  type anonymous.type99 : String enum {
    PurchaseOrder;
    PurchaseOrder_desc = 'PurchaseOrder desc';
    PurchaseOrderItem;
    PurchaseOrderItem_desc = 'PurchaseOrderItem desc';
    TextObjectType;
    TextObjectType_desc = 'TextObjectType desc';
    Language;
    Language_desc = 'Language desc';
    PurchaseOrderItemUniqueID;
    PurchaseOrderItemUniqueID_desc = 'PurchaseOrderItemUniqueID desc';
  };

  @assert.range : true
  type anonymous.type100 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    TextObjectType;
    Language;
    PlainLongText;
    PurchaseOrderItemUniqueID;
  };

  @assert.range : true
  type anonymous.type101 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItem;
  };

  @assert.range : true
  type anonymous.type102 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    TextObjectType;
    Language;
    PlainLongText;
    PurchaseOrderItemUniqueID;
  };

  @assert.range : true
  type anonymous.type103 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItem;
  };

  @assert.range : true
  type anonymous.type104 : String enum {
    PurchaseOrder;
    PurchaseOrderType;
    PurchaseOrderSubtype;
    PurchasingDocumentOrigin;
    PurchasingDocumentProcessCode;
    CreatedByUser;
    CreationDate;
    PurchaseOrderDate;
    LastChangeDateTime;
    ValidityStartDate;
    ValidityEndDate;
    Language;
    PurchaseOrderDeletionCode;
    ReleaseIsNotCompleted;
    PurchasingCompletenessStatus;
    PurchasingProcessingStatus;
    PurgReleaseSequenceStatus;
    ReleaseCode;
    PurchasingReleaseStrategy;
    PurgReasonForDocCancellation;
    CompanyCode;
    PurchasingOrganization;
    PurchasingGroup;
    Supplier;
    ManualSupplierAddressID;
    SupplierAddressID;
    SupplierRespSalesPersonName;
    SupplierPhoneNumber;
    SupplyingSupplier;
    SupplyingPlant;
    InvoicingParty;
    Customer;
    PurchaseContract;
    SupplierQuotationExternalID;
    QuotationSubmissionDate;
    ItemNumberIntervalForSubItems;
    PaymentTerms;
    CashDiscount1Days;
    CashDiscount2Days;
    NetPaymentDays;
    CashDiscount1Percent;
    CashDiscount2Percent;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsVersion;
    IncotermsLocation1;
    IncotermsLocation2;
    IsIntrastatReportingRelevant;
    IsIntrastatReportingExcluded;
    CorrespncExternalReference;
    CorrespncInternalReference;
    PricingDocument;
    PricingProcedure;
    DocumentCurrency;
    ExchangeRate;
    ExchangeRateIsFixed;
    TaxReturnCountry;
    VATRegistrationCountry;
    PurgAggrgdProdCmplncSuplrSts;
    PurgAggrgdProdMarketabilitySts;
    PurgAggrgdSftyDataSheetStatus;
    PurgProdCmplncTotDngrsGoodsSts;
    PurchasingCollectiveNumber;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type105 : String enum {
    _ = '*';
    _PurchaseOrderItem;
    _PurchaseOrderNote;
    _PurchaseOrderPartner;
    _SupplierAddress;
  };

  @assert.range : true
  type anonymous.type106 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    PurchaseOrderCategory;
    DocumentCurrency;
    PurchasingDocumentDeletionCode;
    MaterialGroup;
    Material;
    MaterialType;
    SupplierMaterialNumber;
    SupplierSubrange;
    ManufacturerPartNmbr;
    Manufacturer;
    ManufacturerMaterial;
    PurchaseOrderItemText;
    ProductTypeCode;
    CompanyCode;
    Plant;
    ManualDeliveryAddressID;
    ReferenceDeliveryAddressID;
    Customer;
    Subcontractor;
    SupplierIsSubcontractor;
    CrossPlantConfigurableProduct;
    ArticleCategory;
    PlndOrderReplnmtElmntType;
    ProductPurchasePointsQtyUnit;
    ProductPurchasePointsQty;
    StorageLocation;
    PurchaseOrderQuantityUnit;
    OrderItemQtyToBaseQtyNmrtr;
    OrderItemQtyToBaseQtyDnmntr;
    NetPriceQuantity;
    IsCompletelyDelivered;
    IsFinallyInvoiced;
    GoodsReceiptIsExpected;
    InvoiceIsExpected;
    IsOrderAcknRqd;
    InvoiceIsGoodsReceiptBased;
    PurchaseContract;
    PurchaseContractItem;
    PurchaseRequisition;
    PurchaseRequisitionItem;
    RequirementTracking;
    SupplierQuotation;
    SupplierQuotationItem;
    EvaldRcptSettlmtIsAllowed;
    UnlimitedOverdeliveryIsAllowed;
    OverdelivTolrtdLmtRatioInPct;
    UnderdelivTolrtdLmtRatioInPct;
    RequisitionerName;
    PlannedDeliveryDurationInDays;
    GoodsReceiptDurationInDays;
    PartialDeliveryIsAllowed;
    ConsumptionPosting;
    ServicePerformer;
    ServicePackage;
    BaseUnit;
    PurchaseOrderItemCategory;
    ProfitCenter;
    OrderPriceUnit;
    ItemVolumeUnit;
    ItemWeightUnit;
    MultipleAcctAssgmtDistribution;
    PartialInvoiceDistribution;
    PricingDateControl;
    IsStatisticalItem;
    PurchasingParentItem;
    GoodsReceiptLatestCreationDate;
    IsReturnsItem;
    PurchasingOrderReason;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsLocation1;
    IncotermsLocation2;
    PriorSupplier;
    InternationalArticleNumber;
    IntrastatServiceCode;
    CommodityCode;
    MaterialFreightGroup;
    DiscountInKindEligibility;
    PurgItemIsBlockedForDelivery;
    SupplierConfirmationControlKey;
    PurgDocOrderAcknNumber;
    PriceIsToBePrinted;
    AccountAssignmentCategory;
    PurchasingInfoRecord;
    NetAmount;
    GrossAmount;
    EffectiveAmount;
    Subtotal1Amount;
    Subtotal2Amount;
    Subtotal3Amount;
    Subtotal4Amount;
    Subtotal5Amount;
    Subtotal6Amount;
    OrderQuantity;
    NetPriceAmount;
    ItemVolume;
    ItemGrossWeight;
    ItemNetWeight;
    OrderPriceUnitToOrderUnitNmrtr;
    OrdPriceUnitToOrderUnitDnmntr;
    GoodsReceiptIsNonValuated;
    IsToBeAcceptedAtOrigin;
    TaxCode;
    TaxJurisdiction;
    TaxCountry;
    TaxDeterminationDate;
    ShippingInstruction;
    NonDeductibleInputTaxAmount;
    StockType;
    ValuationType;
    ValuationCategory;
    ItemIsRejectedBySupplier;
    PurgDocPriceDate;
    PurchasingInfoRecordUpdateCode;
    InventorySpecialStockType;
    DeliveryDocumentType;
    IssuingStorageLocation;
    AllocationTable;
    AllocationTableItem;
    RetailPromotion;
    PurgConfigurableItemNumber;
    PurgDocAggrgdSubitemCategory;
    PurgExternalSortNumber;
    Batch;
    PurchasingItemIsFreeOfCharge;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    ExpectedOverallLimitAmount;
    OverallLimitAmount;
    PurContractForOverallLimit;
    PurContractItemForOverallLimit;
    PurgProdCmplncSupplierStatus;
    PurgProductMarketabilityStatus;
    PurgSafetyDataSheetStatus;
    PurgProdCmplncDngrsGoodsStatus;
    BR_MaterialOrigin;
    BR_MaterialUsage;
    BR_CFOPCategory;
    BR_NCM;
    ConsumptionTaxCtrlCode;
    BR_IsProducedInHouse;
    ProductSeasonYear;
    ProductSeason;
    ProductCollection;
    ProductTheme;
    SeasonCompletenessStatus;
    ShippingGroupRule;
    ShippingGroupNumber;
    ProductCharacteristic1;
    ProductCharacteristic2;
    ProductCharacteristic3;
    PurgDocSubitemCategory;
    DiversionStatus;
    ReferenceDocumentNumber;
    ReferenceDocumentItem;
    PurchaseOrderReferenceType;
    RefDocSchdLnNmbrForTrcblyInPO;
    ItemHasValueAddedService;
    ValAddedSrvcParentItmNumber;
    StockSegment;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type107 : String enum {
    _ = '*';
    _DeliveryAddress;
    _POItemValueAddedService;
    _PurchaseOrder;
    _PurchaseOrderInvoicingPlan;
    _PurchaseOrderItemNote;
    _PurchaseOrderItemReturn;
    _PurchaseOrderScheduleLineTP;
    _PurOrdAccountAssignment;
    _PurOrdPricingElement;
  };

  @assert.range : true
  type anonymous.type108 : String enum {
    PurchaseOrder;
    PurchaseOrder_desc = 'PurchaseOrder desc';
    PurchaseOrderItem;
    PurchaseOrderItem_desc = 'PurchaseOrderItem desc';
    PurchaseOrderItemUniqueID;
    PurchaseOrderItemUniqueID_desc = 'PurchaseOrderItemUniqueID desc';
    Plant;
    Plant_desc = 'Plant desc';
    ReturnsFollowUpActivity;
    ReturnsFollowUpActivity_desc = 'ReturnsFollowUpActivity desc';
    ItemIsRejectedBySupplier;
    ItemIsRejectedBySupplier_desc = 'ItemIsRejectedBySupplier desc';
    SupplierRetMatlAuthzn;
    SupplierRetMatlAuthzn_desc = 'SupplierRetMatlAuthzn desc';
    SuplrRetMatlAuthznIsRequired;
    SuplrRetMatlAuthznIsRequired_desc = 'SuplrRetMatlAuthznIsRequired desc';
    ReplacementMaterialIsRequested;
    ReplacementMaterialIsRequested_desc = 'ReplacementMaterialIsRequested desc';
    SAP__Messages;
    SAP__Messages_desc = 'SAP__Messages desc';
  };

  @assert.range : true
  type anonymous.type109 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    PurchaseOrderItemUniqueID;
    Plant;
    ReturnsFollowUpActivity;
    ItemIsRejectedBySupplier;
    SupplierRetMatlAuthzn;
    SuplrRetMatlAuthznIsRequired;
    ReplacementMaterialIsRequested;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type110 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItem;
    _PurOrdItmRetProcNxtPlant;
  };

  @assert.range : true
  type anonymous.type111 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    PurchaseOrderItemUniqueID;
    Plant;
    ReturnsFollowUpActivity;
    ItemIsRejectedBySupplier;
    SupplierRetMatlAuthzn;
    SuplrRetMatlAuthznIsRequired;
    ReplacementMaterialIsRequested;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type112 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItem;
    _PurOrdItmRetProcNxtPlant;
  };

  @assert.range : true
  type anonymous.type113 : String enum {
    PurchaseOrder;
    PurchaseOrderType;
    PurchaseOrderSubtype;
    PurchasingDocumentOrigin;
    PurchasingDocumentProcessCode;
    CreatedByUser;
    CreationDate;
    PurchaseOrderDate;
    LastChangeDateTime;
    ValidityStartDate;
    ValidityEndDate;
    Language;
    PurchaseOrderDeletionCode;
    ReleaseIsNotCompleted;
    PurchasingCompletenessStatus;
    PurchasingProcessingStatus;
    PurgReleaseSequenceStatus;
    ReleaseCode;
    PurchasingReleaseStrategy;
    PurgReasonForDocCancellation;
    CompanyCode;
    PurchasingOrganization;
    PurchasingGroup;
    Supplier;
    ManualSupplierAddressID;
    SupplierAddressID;
    SupplierRespSalesPersonName;
    SupplierPhoneNumber;
    SupplyingSupplier;
    SupplyingPlant;
    InvoicingParty;
    Customer;
    PurchaseContract;
    SupplierQuotationExternalID;
    QuotationSubmissionDate;
    ItemNumberIntervalForSubItems;
    PaymentTerms;
    CashDiscount1Days;
    CashDiscount2Days;
    NetPaymentDays;
    CashDiscount1Percent;
    CashDiscount2Percent;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsVersion;
    IncotermsLocation1;
    IncotermsLocation2;
    IsIntrastatReportingRelevant;
    IsIntrastatReportingExcluded;
    CorrespncExternalReference;
    CorrespncInternalReference;
    PricingDocument;
    PricingProcedure;
    DocumentCurrency;
    ExchangeRate;
    ExchangeRateIsFixed;
    TaxReturnCountry;
    VATRegistrationCountry;
    PurgAggrgdProdCmplncSuplrSts;
    PurgAggrgdProdMarketabilitySts;
    PurgAggrgdSftyDataSheetStatus;
    PurgProdCmplncTotDngrsGoodsSts;
    PurchasingCollectiveNumber;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type114 : String enum {
    _ = '*';
    _PurchaseOrderItem;
    _PurchaseOrderNote;
    _PurchaseOrderPartner;
    _SupplierAddress;
  };

  @assert.range : true
  type anonymous.type115 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    PurchaseOrderCategory;
    DocumentCurrency;
    PurchasingDocumentDeletionCode;
    MaterialGroup;
    Material;
    MaterialType;
    SupplierMaterialNumber;
    SupplierSubrange;
    ManufacturerPartNmbr;
    Manufacturer;
    ManufacturerMaterial;
    PurchaseOrderItemText;
    ProductTypeCode;
    CompanyCode;
    Plant;
    ManualDeliveryAddressID;
    ReferenceDeliveryAddressID;
    Customer;
    Subcontractor;
    SupplierIsSubcontractor;
    CrossPlantConfigurableProduct;
    ArticleCategory;
    PlndOrderReplnmtElmntType;
    ProductPurchasePointsQtyUnit;
    ProductPurchasePointsQty;
    StorageLocation;
    PurchaseOrderQuantityUnit;
    OrderItemQtyToBaseQtyNmrtr;
    OrderItemQtyToBaseQtyDnmntr;
    NetPriceQuantity;
    IsCompletelyDelivered;
    IsFinallyInvoiced;
    GoodsReceiptIsExpected;
    InvoiceIsExpected;
    IsOrderAcknRqd;
    InvoiceIsGoodsReceiptBased;
    PurchaseContract;
    PurchaseContractItem;
    PurchaseRequisition;
    PurchaseRequisitionItem;
    RequirementTracking;
    SupplierQuotation;
    SupplierQuotationItem;
    EvaldRcptSettlmtIsAllowed;
    UnlimitedOverdeliveryIsAllowed;
    OverdelivTolrtdLmtRatioInPct;
    UnderdelivTolrtdLmtRatioInPct;
    RequisitionerName;
    PlannedDeliveryDurationInDays;
    GoodsReceiptDurationInDays;
    PartialDeliveryIsAllowed;
    ConsumptionPosting;
    ServicePerformer;
    ServicePackage;
    BaseUnit;
    PurchaseOrderItemCategory;
    ProfitCenter;
    OrderPriceUnit;
    ItemVolumeUnit;
    ItemWeightUnit;
    MultipleAcctAssgmtDistribution;
    PartialInvoiceDistribution;
    PricingDateControl;
    IsStatisticalItem;
    PurchasingParentItem;
    GoodsReceiptLatestCreationDate;
    IsReturnsItem;
    PurchasingOrderReason;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsLocation1;
    IncotermsLocation2;
    PriorSupplier;
    InternationalArticleNumber;
    IntrastatServiceCode;
    CommodityCode;
    MaterialFreightGroup;
    DiscountInKindEligibility;
    PurgItemIsBlockedForDelivery;
    SupplierConfirmationControlKey;
    PurgDocOrderAcknNumber;
    PriceIsToBePrinted;
    AccountAssignmentCategory;
    PurchasingInfoRecord;
    NetAmount;
    GrossAmount;
    EffectiveAmount;
    Subtotal1Amount;
    Subtotal2Amount;
    Subtotal3Amount;
    Subtotal4Amount;
    Subtotal5Amount;
    Subtotal6Amount;
    OrderQuantity;
    NetPriceAmount;
    ItemVolume;
    ItemGrossWeight;
    ItemNetWeight;
    OrderPriceUnitToOrderUnitNmrtr;
    OrdPriceUnitToOrderUnitDnmntr;
    GoodsReceiptIsNonValuated;
    IsToBeAcceptedAtOrigin;
    TaxCode;
    TaxJurisdiction;
    TaxCountry;
    TaxDeterminationDate;
    ShippingInstruction;
    NonDeductibleInputTaxAmount;
    StockType;
    ValuationType;
    ValuationCategory;
    ItemIsRejectedBySupplier;
    PurgDocPriceDate;
    PurchasingInfoRecordUpdateCode;
    InventorySpecialStockType;
    DeliveryDocumentType;
    IssuingStorageLocation;
    AllocationTable;
    AllocationTableItem;
    RetailPromotion;
    PurgConfigurableItemNumber;
    PurgDocAggrgdSubitemCategory;
    PurgExternalSortNumber;
    Batch;
    PurchasingItemIsFreeOfCharge;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    ExpectedOverallLimitAmount;
    OverallLimitAmount;
    PurContractForOverallLimit;
    PurContractItemForOverallLimit;
    PurgProdCmplncSupplierStatus;
    PurgProductMarketabilityStatus;
    PurgSafetyDataSheetStatus;
    PurgProdCmplncDngrsGoodsStatus;
    BR_MaterialOrigin;
    BR_MaterialUsage;
    BR_CFOPCategory;
    BR_NCM;
    ConsumptionTaxCtrlCode;
    BR_IsProducedInHouse;
    ProductSeasonYear;
    ProductSeason;
    ProductCollection;
    ProductTheme;
    SeasonCompletenessStatus;
    ShippingGroupRule;
    ShippingGroupNumber;
    ProductCharacteristic1;
    ProductCharacteristic2;
    ProductCharacteristic3;
    PurgDocSubitemCategory;
    DiversionStatus;
    ReferenceDocumentNumber;
    ReferenceDocumentItem;
    PurchaseOrderReferenceType;
    RefDocSchdLnNmbrForTrcblyInPO;
    ItemHasValueAddedService;
    ValAddedSrvcParentItmNumber;
    StockSegment;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type116 : String enum {
    _ = '*';
    _DeliveryAddress;
    _POItemValueAddedService;
    _PurchaseOrder;
    _PurchaseOrderInvoicingPlan;
    _PurchaseOrderItemNote;
    _PurchaseOrderItemReturn;
    _PurchaseOrderScheduleLineTP;
    _PurOrdAccountAssignment;
    _PurOrdPricingElement;
  };

  @assert.range : true
  type anonymous.type117 : String enum {
    PurchaseOrder;
    PurchaseOrder_desc = 'PurchaseOrder desc';
    PurchaseOrderItem;
    PurchaseOrderItem_desc = 'PurchaseOrderItem desc';
    NumberOfNextPlants;
    NumberOfNextPlants_desc = 'NumberOfNextPlants desc';
    NextPlantForFollowUpActivity;
    NextPlantForFollowUpActivity_desc = 'NextPlantForFollowUpActivity desc';
    SAP__Messages;
    SAP__Messages_desc = 'SAP__Messages desc';
  };

  @assert.range : true
  type anonymous.type118 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    NumberOfNextPlants;
    NextPlantForFollowUpActivity;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type119 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItemReturn;
  };

  @assert.range : true
  type anonymous.type120 : String enum {
    PurchaseOrder;
    PurchaseOrder_desc = 'PurchaseOrder desc';
    TextObjectType;
    TextObjectType_desc = 'TextObjectType desc';
    Language;
    Language_desc = 'Language desc';
  };

  @assert.range : true
  type anonymous.type121 : String enum {
    PurchaseOrder;
    TextObjectType;
    Language;
    PlainLongText;
  };

  @assert.range : true
  type anonymous.type122 : String enum {
    _ = '*';
    _PurchaseOrder;
  };

  @assert.range : true
  type anonymous.type123 : String enum {
    PurchaseOrder;
    TextObjectType;
    Language;
    PlainLongText;
  };

  @assert.range : true
  type anonymous.type124 : String enum {
    _ = '*';
    _PurchaseOrder;
  };

  @assert.range : true
  type anonymous.type125 : String enum {
    PurchaseOrder;
    PurchaseOrderType;
    PurchaseOrderSubtype;
    PurchasingDocumentOrigin;
    PurchasingDocumentProcessCode;
    CreatedByUser;
    CreationDate;
    PurchaseOrderDate;
    LastChangeDateTime;
    ValidityStartDate;
    ValidityEndDate;
    Language;
    PurchaseOrderDeletionCode;
    ReleaseIsNotCompleted;
    PurchasingCompletenessStatus;
    PurchasingProcessingStatus;
    PurgReleaseSequenceStatus;
    ReleaseCode;
    PurchasingReleaseStrategy;
    PurgReasonForDocCancellation;
    CompanyCode;
    PurchasingOrganization;
    PurchasingGroup;
    Supplier;
    ManualSupplierAddressID;
    SupplierAddressID;
    SupplierRespSalesPersonName;
    SupplierPhoneNumber;
    SupplyingSupplier;
    SupplyingPlant;
    InvoicingParty;
    Customer;
    PurchaseContract;
    SupplierQuotationExternalID;
    QuotationSubmissionDate;
    ItemNumberIntervalForSubItems;
    PaymentTerms;
    CashDiscount1Days;
    CashDiscount2Days;
    NetPaymentDays;
    CashDiscount1Percent;
    CashDiscount2Percent;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsVersion;
    IncotermsLocation1;
    IncotermsLocation2;
    IsIntrastatReportingRelevant;
    IsIntrastatReportingExcluded;
    CorrespncExternalReference;
    CorrespncInternalReference;
    PricingDocument;
    PricingProcedure;
    DocumentCurrency;
    ExchangeRate;
    ExchangeRateIsFixed;
    TaxReturnCountry;
    VATRegistrationCountry;
    PurgAggrgdProdCmplncSuplrSts;
    PurgAggrgdProdMarketabilitySts;
    PurgAggrgdSftyDataSheetStatus;
    PurgProdCmplncTotDngrsGoodsSts;
    PurchasingCollectiveNumber;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type126 : String enum {
    _ = '*';
    _PurchaseOrderItem;
    _PurchaseOrderNote;
    _PurchaseOrderPartner;
    _SupplierAddress;
  };

  @assert.range : true
  type anonymous.type127 : String enum {
    PurchaseOrder;
    PurchaseOrderType;
    PurchaseOrderSubtype;
    PurchasingDocumentOrigin;
    PurchasingDocumentProcessCode;
    CreatedByUser;
    CreationDate;
    PurchaseOrderDate;
    LastChangeDateTime;
    ValidityStartDate;
    ValidityEndDate;
    Language;
    PurchaseOrderDeletionCode;
    ReleaseIsNotCompleted;
    PurchasingCompletenessStatus;
    PurchasingProcessingStatus;
    PurgReleaseSequenceStatus;
    ReleaseCode;
    PurchasingReleaseStrategy;
    PurgReasonForDocCancellation;
    CompanyCode;
    PurchasingOrganization;
    PurchasingGroup;
    Supplier;
    ManualSupplierAddressID;
    SupplierAddressID;
    SupplierRespSalesPersonName;
    SupplierPhoneNumber;
    SupplyingSupplier;
    SupplyingPlant;
    InvoicingParty;
    Customer;
    PurchaseContract;
    SupplierQuotationExternalID;
    QuotationSubmissionDate;
    ItemNumberIntervalForSubItems;
    PaymentTerms;
    CashDiscount1Days;
    CashDiscount2Days;
    NetPaymentDays;
    CashDiscount1Percent;
    CashDiscount2Percent;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsVersion;
    IncotermsLocation1;
    IncotermsLocation2;
    IsIntrastatReportingRelevant;
    IsIntrastatReportingExcluded;
    CorrespncExternalReference;
    CorrespncInternalReference;
    PricingDocument;
    PricingProcedure;
    DocumentCurrency;
    ExchangeRate;
    ExchangeRateIsFixed;
    TaxReturnCountry;
    VATRegistrationCountry;
    PurgAggrgdProdCmplncSuplrSts;
    PurgAggrgdProdMarketabilitySts;
    PurgAggrgdSftyDataSheetStatus;
    PurgProdCmplncTotDngrsGoodsSts;
    PurchasingCollectiveNumber;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type128 : String enum {
    _ = '*';
    _PurchaseOrderItem;
    _PurchaseOrderNote;
    _PurchaseOrderPartner;
    _SupplierAddress;
  };

  @assert.range : true
  type anonymous.type129 : String enum {
    PurchaseOrder;
    PurchaseOrder_desc = 'PurchaseOrder desc';
    PurchaseOrderItem;
    PurchaseOrderItem_desc = 'PurchaseOrderItem desc';
    ScheduleLine;
    ScheduleLine_desc = 'ScheduleLine desc';
    ScheduleLineDeliveryDate;
    ScheduleLineDeliveryDate_desc = 'ScheduleLineDeliveryDate desc';
    SchedLineStscDeliveryDate;
    SchedLineStscDeliveryDate_desc = 'SchedLineStscDeliveryDate desc';
    PerformancePeriodStartDate;
    PerformancePeriodStartDate_desc = 'PerformancePeriodStartDate desc';
    PerformancePeriodEndDate;
    PerformancePeriodEndDate_desc = 'PerformancePeriodEndDate desc';
    ScheduleLineDeliveryTime;
    ScheduleLineDeliveryTime_desc = 'ScheduleLineDeliveryTime desc';
    Batch;
    Batch_desc = 'Batch desc';
    BatchBySupplier;
    BatchBySupplier_desc = 'BatchBySupplier desc';
    ScheduleLineOrderQuantity;
    ScheduleLineOrderQuantity_desc = 'ScheduleLineOrderQuantity desc';
    OpenPurchaseOrderQuantity;
    OpenPurchaseOrderQuantity_desc = 'OpenPurchaseOrderQuantity desc';
    PurchaseOrderQuantityUnit;
    PurchaseOrderQuantityUnit_desc = 'PurchaseOrderQuantityUnit desc';
    Currency;
    Currency_desc = 'Currency desc';
    PurchaseRequisition;
    PurchaseRequisition_desc = 'PurchaseRequisition desc';
    PurchaseRequisitionItem;
    PurchaseRequisitionItem_desc = 'PurchaseRequisitionItem desc';
    DelivDateCategory;
    DelivDateCategory_desc = 'DelivDateCategory desc';
    ScheduleLineOrderDate;
    ScheduleLineOrderDate_desc = 'ScheduleLineOrderDate desc';
    ProductAvailabilityDate;
    ProductAvailabilityDate_desc = 'ProductAvailabilityDate desc';
    LoadingDate;
    LoadingDate_desc = 'LoadingDate desc';
    LoadingTime;
    LoadingTime_desc = 'LoadingTime desc';
    TransportationPlanningDate;
    TransportationPlanningDate_desc = 'TransportationPlanningDate desc';
    TransportationPlanningTime;
    TransportationPlanningTime_desc = 'TransportationPlanningTime desc';
    GoodsIssueDate;
    GoodsIssueDate_desc = 'GoodsIssueDate desc';
    GoodsIssueTime;
    GoodsIssueTime_desc = 'GoodsIssueTime desc';
    RouteSchedule;
    RouteSchedule_desc = 'RouteSchedule desc';
    ProductAvailabilityTime;
    ProductAvailabilityTime_desc = 'ProductAvailabilityTime desc';
    SAP__Messages;
    SAP__Messages_desc = 'SAP__Messages desc';
  };

  @assert.range : true
  type anonymous.type130 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    ScheduleLine;
    ScheduleLineDeliveryDate;
    SchedLineStscDeliveryDate;
    PerformancePeriodStartDate;
    PerformancePeriodEndDate;
    ScheduleLineDeliveryTime;
    Batch;
    BatchBySupplier;
    ScheduleLineOrderQuantity;
    OpenPurchaseOrderQuantity;
    PurchaseOrderQuantityUnit;
    Currency;
    PurchaseRequisition;
    PurchaseRequisitionItem;
    DelivDateCategory;
    ScheduleLineOrderDate;
    ProductAvailabilityDate;
    LoadingDate;
    LoadingTime;
    TransportationPlanningDate;
    TransportationPlanningTime;
    GoodsIssueDate;
    GoodsIssueTime;
    RouteSchedule;
    ProductAvailabilityTime;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type131 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItem;
    _SubcontractingComponent;
  };

  @assert.range : true
  type anonymous.type132 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    ScheduleLine;
    ScheduleLineDeliveryDate;
    SchedLineStscDeliveryDate;
    PerformancePeriodStartDate;
    PerformancePeriodEndDate;
    ScheduleLineDeliveryTime;
    Batch;
    BatchBySupplier;
    ScheduleLineOrderQuantity;
    OpenPurchaseOrderQuantity;
    PurchaseOrderQuantityUnit;
    Currency;
    PurchaseRequisition;
    PurchaseRequisitionItem;
    DelivDateCategory;
    ScheduleLineOrderDate;
    ProductAvailabilityDate;
    LoadingDate;
    LoadingTime;
    TransportationPlanningDate;
    TransportationPlanningTime;
    GoodsIssueDate;
    GoodsIssueTime;
    RouteSchedule;
    ProductAvailabilityTime;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type133 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItem;
    _SubcontractingComponent;
  };

  @assert.range : true
  type anonymous.type134 : String enum {
    PurchaseOrder;
    PurchaseOrderType;
    PurchaseOrderSubtype;
    PurchasingDocumentOrigin;
    PurchasingDocumentProcessCode;
    CreatedByUser;
    CreationDate;
    PurchaseOrderDate;
    LastChangeDateTime;
    ValidityStartDate;
    ValidityEndDate;
    Language;
    PurchaseOrderDeletionCode;
    ReleaseIsNotCompleted;
    PurchasingCompletenessStatus;
    PurchasingProcessingStatus;
    PurgReleaseSequenceStatus;
    ReleaseCode;
    PurchasingReleaseStrategy;
    PurgReasonForDocCancellation;
    CompanyCode;
    PurchasingOrganization;
    PurchasingGroup;
    Supplier;
    ManualSupplierAddressID;
    SupplierAddressID;
    SupplierRespSalesPersonName;
    SupplierPhoneNumber;
    SupplyingSupplier;
    SupplyingPlant;
    InvoicingParty;
    Customer;
    PurchaseContract;
    SupplierQuotationExternalID;
    QuotationSubmissionDate;
    ItemNumberIntervalForSubItems;
    PaymentTerms;
    CashDiscount1Days;
    CashDiscount2Days;
    NetPaymentDays;
    CashDiscount1Percent;
    CashDiscount2Percent;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsVersion;
    IncotermsLocation1;
    IncotermsLocation2;
    IsIntrastatReportingRelevant;
    IsIntrastatReportingExcluded;
    CorrespncExternalReference;
    CorrespncInternalReference;
    PricingDocument;
    PricingProcedure;
    DocumentCurrency;
    ExchangeRate;
    ExchangeRateIsFixed;
    TaxReturnCountry;
    VATRegistrationCountry;
    PurgAggrgdProdCmplncSuplrSts;
    PurgAggrgdProdMarketabilitySts;
    PurgAggrgdSftyDataSheetStatus;
    PurgProdCmplncTotDngrsGoodsSts;
    PurchasingCollectiveNumber;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type135 : String enum {
    _ = '*';
    _PurchaseOrderItem;
    _PurchaseOrderNote;
    _PurchaseOrderPartner;
    _SupplierAddress;
  };

  @assert.range : true
  type anonymous.type136 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    PurchaseOrderCategory;
    DocumentCurrency;
    PurchasingDocumentDeletionCode;
    MaterialGroup;
    Material;
    MaterialType;
    SupplierMaterialNumber;
    SupplierSubrange;
    ManufacturerPartNmbr;
    Manufacturer;
    ManufacturerMaterial;
    PurchaseOrderItemText;
    ProductTypeCode;
    CompanyCode;
    Plant;
    ManualDeliveryAddressID;
    ReferenceDeliveryAddressID;
    Customer;
    Subcontractor;
    SupplierIsSubcontractor;
    CrossPlantConfigurableProduct;
    ArticleCategory;
    PlndOrderReplnmtElmntType;
    ProductPurchasePointsQtyUnit;
    ProductPurchasePointsQty;
    StorageLocation;
    PurchaseOrderQuantityUnit;
    OrderItemQtyToBaseQtyNmrtr;
    OrderItemQtyToBaseQtyDnmntr;
    NetPriceQuantity;
    IsCompletelyDelivered;
    IsFinallyInvoiced;
    GoodsReceiptIsExpected;
    InvoiceIsExpected;
    IsOrderAcknRqd;
    InvoiceIsGoodsReceiptBased;
    PurchaseContract;
    PurchaseContractItem;
    PurchaseRequisition;
    PurchaseRequisitionItem;
    RequirementTracking;
    SupplierQuotation;
    SupplierQuotationItem;
    EvaldRcptSettlmtIsAllowed;
    UnlimitedOverdeliveryIsAllowed;
    OverdelivTolrtdLmtRatioInPct;
    UnderdelivTolrtdLmtRatioInPct;
    RequisitionerName;
    PlannedDeliveryDurationInDays;
    GoodsReceiptDurationInDays;
    PartialDeliveryIsAllowed;
    ConsumptionPosting;
    ServicePerformer;
    ServicePackage;
    BaseUnit;
    PurchaseOrderItemCategory;
    ProfitCenter;
    OrderPriceUnit;
    ItemVolumeUnit;
    ItemWeightUnit;
    MultipleAcctAssgmtDistribution;
    PartialInvoiceDistribution;
    PricingDateControl;
    IsStatisticalItem;
    PurchasingParentItem;
    GoodsReceiptLatestCreationDate;
    IsReturnsItem;
    PurchasingOrderReason;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsLocation1;
    IncotermsLocation2;
    PriorSupplier;
    InternationalArticleNumber;
    IntrastatServiceCode;
    CommodityCode;
    MaterialFreightGroup;
    DiscountInKindEligibility;
    PurgItemIsBlockedForDelivery;
    SupplierConfirmationControlKey;
    PurgDocOrderAcknNumber;
    PriceIsToBePrinted;
    AccountAssignmentCategory;
    PurchasingInfoRecord;
    NetAmount;
    GrossAmount;
    EffectiveAmount;
    Subtotal1Amount;
    Subtotal2Amount;
    Subtotal3Amount;
    Subtotal4Amount;
    Subtotal5Amount;
    Subtotal6Amount;
    OrderQuantity;
    NetPriceAmount;
    ItemVolume;
    ItemGrossWeight;
    ItemNetWeight;
    OrderPriceUnitToOrderUnitNmrtr;
    OrdPriceUnitToOrderUnitDnmntr;
    GoodsReceiptIsNonValuated;
    IsToBeAcceptedAtOrigin;
    TaxCode;
    TaxJurisdiction;
    TaxCountry;
    TaxDeterminationDate;
    ShippingInstruction;
    NonDeductibleInputTaxAmount;
    StockType;
    ValuationType;
    ValuationCategory;
    ItemIsRejectedBySupplier;
    PurgDocPriceDate;
    PurchasingInfoRecordUpdateCode;
    InventorySpecialStockType;
    DeliveryDocumentType;
    IssuingStorageLocation;
    AllocationTable;
    AllocationTableItem;
    RetailPromotion;
    PurgConfigurableItemNumber;
    PurgDocAggrgdSubitemCategory;
    PurgExternalSortNumber;
    Batch;
    PurchasingItemIsFreeOfCharge;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    ExpectedOverallLimitAmount;
    OverallLimitAmount;
    PurContractForOverallLimit;
    PurContractItemForOverallLimit;
    PurgProdCmplncSupplierStatus;
    PurgProductMarketabilityStatus;
    PurgSafetyDataSheetStatus;
    PurgProdCmplncDngrsGoodsStatus;
    BR_MaterialOrigin;
    BR_MaterialUsage;
    BR_CFOPCategory;
    BR_NCM;
    ConsumptionTaxCtrlCode;
    BR_IsProducedInHouse;
    ProductSeasonYear;
    ProductSeason;
    ProductCollection;
    ProductTheme;
    SeasonCompletenessStatus;
    ShippingGroupRule;
    ShippingGroupNumber;
    ProductCharacteristic1;
    ProductCharacteristic2;
    ProductCharacteristic3;
    PurgDocSubitemCategory;
    DiversionStatus;
    ReferenceDocumentNumber;
    ReferenceDocumentItem;
    PurchaseOrderReferenceType;
    RefDocSchdLnNmbrForTrcblyInPO;
    ItemHasValueAddedService;
    ValAddedSrvcParentItmNumber;
    StockSegment;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type137 : String enum {
    _ = '*';
    _DeliveryAddress;
    _POItemValueAddedService;
    _PurchaseOrder;
    _PurchaseOrderInvoicingPlan;
    _PurchaseOrderItemNote;
    _PurchaseOrderItemReturn;
    _PurchaseOrderScheduleLineTP;
    _PurOrdAccountAssignment;
    _PurOrdPricingElement;
  };

  @assert.range : true
  type anonymous.type138 : String enum {
    PurchaseOrder;
    PurchaseOrder_desc = 'PurchaseOrder desc';
    PurchaseOrderItem;
    PurchaseOrderItem_desc = 'PurchaseOrderItem desc';
    ScheduleLine;
    ScheduleLine_desc = 'ScheduleLine desc';
    ReservationItem;
    ReservationItem_desc = 'ReservationItem desc';
    RecordType;
    RecordType_desc = 'RecordType desc';
    Material;
    Material_desc = 'Material desc';
    IsMaterialProvision;
    IsMaterialProvision_desc = 'IsMaterialProvision desc';
    MaterialProvisionType;
    MaterialProvisionType_desc = 'MaterialProvisionType desc';
    MaterialQtyToBaseQtyNmrtr;
    MaterialQtyToBaseQtyNmrtr_desc = 'MaterialQtyToBaseQtyNmrtr desc';
    MaterialQtyToBaseQtyDnmntr;
    MaterialQtyToBaseQtyDnmntr_desc = 'MaterialQtyToBaseQtyDnmntr desc';
    MaterialRevisionLevel;
    MaterialRevisionLevel_desc = 'MaterialRevisionLevel desc';
    MaterialCompIsVariableSized;
    MaterialCompIsVariableSized_desc = 'MaterialCompIsVariableSized desc';
    MaterialComponentIsPhantomItem;
    MaterialComponentIsPhantomItem_desc = 'MaterialComponentIsPhantomItem desc';
    Reservation;
    Reservation_desc = 'Reservation desc';
    RequiredQuantity;
    RequiredQuantity_desc = 'RequiredQuantity desc';
    RequirementDate;
    RequirementDate_desc = 'RequirementDate desc';
    RequirementTime;
    RequirementTime_desc = 'RequirementTime desc';
    ReservationIsFinallyIssued;
    ReservationIsFinallyIssued_desc = 'ReservationIsFinallyIssued desc';
    BaseUnit;
    BaseUnit_desc = 'BaseUnit desc';
    QuantityInEntryUnit;
    QuantityInEntryUnit_desc = 'QuantityInEntryUnit desc';
    EntryUnit;
    EntryUnit_desc = 'EntryUnit desc';
    VariableSizeItemQuantity;
    VariableSizeItemQuantity_desc = 'VariableSizeItemQuantity desc';
    VariableSizeItemUnit;
    VariableSizeItemUnit_desc = 'VariableSizeItemUnit desc';
    VariableSizeComponentUnit;
    VariableSizeComponentUnit_desc = 'VariableSizeComponentUnit desc';
    VariableSizeComponentQuantity;
    VariableSizeComponentQuantity_desc = 'VariableSizeComponentQuantity desc';
    UnitOfMeasureForSize1To3;
    UnitOfMeasureForSize1To3_desc = 'UnitOfMeasureForSize1To3 desc';
    Size1;
    Size1_desc = 'Size1 desc';
    Size2;
    Size2_desc = 'Size2 desc';
    Size3;
    Size3_desc = 'Size3 desc';
    Plant;
    Plant_desc = 'Plant desc';
    LatestRequirementDate;
    LatestRequirementDate_desc = 'LatestRequirementDate desc';
    OrderLevelValue;
    OrderLevelValue_desc = 'OrderLevelValue desc';
    OrderPathValue;
    OrderPathValue_desc = 'OrderPathValue desc';
    BillOfMaterialItemNumber;
    BillOfMaterialItemNumber_desc = 'BillOfMaterialItemNumber desc';
    MatlCompFreeDefinedAttribute;
    MatlCompFreeDefinedAttribute_desc = 'MatlCompFreeDefinedAttribute desc';
    BOMItemCategory;
    BOMItemCategory_desc = 'BOMItemCategory desc';
    IsBulkMaterialComponent;
    IsBulkMaterialComponent_desc = 'IsBulkMaterialComponent desc';
    AccountAssignmentCategory;
    AccountAssignmentCategory_desc = 'AccountAssignmentCategory desc';
    InventorySpecialStockType;
    InventorySpecialStockType_desc = 'InventorySpecialStockType desc';
    ConsumptionPosting;
    ConsumptionPosting_desc = 'ConsumptionPosting desc';
    InventorySpecialStockValnType;
    InventorySpecialStockValnType_desc = 'InventorySpecialStockValnType desc';
    DebitCreditCode;
    DebitCreditCode_desc = 'DebitCreditCode desc';
    WithdrawnQuantity;
    WithdrawnQuantity_desc = 'WithdrawnQuantity desc';
    QuantityIsFixed;
    QuantityIsFixed_desc = 'QuantityIsFixed desc';
    ComponentScrapInPercent;
    ComponentScrapInPercent_desc = 'ComponentScrapInPercent desc';
    OperationScrapInPercent;
    OperationScrapInPercent_desc = 'OperationScrapInPercent desc';
    IsNetScrap;
    IsNetScrap_desc = 'IsNetScrap desc';
    LeadTimeOffset;
    LeadTimeOffset_desc = 'LeadTimeOffset desc';
    QuantityDistributionKey;
    QuantityDistributionKey_desc = 'QuantityDistributionKey desc';
    FormulaKey;
    FormulaKey_desc = 'FormulaKey desc';
    StorageLocation;
    StorageLocation_desc = 'StorageLocation desc';
    ProductionSupplyArea;
    ProductionSupplyArea_desc = 'ProductionSupplyArea desc';
    Batch;
    Batch_desc = 'Batch desc';
    BOMItemDescription;
    BOMItemDescription_desc = 'BOMItemDescription desc';
    BOMItemText2;
    BOMItemText2_desc = 'BOMItemText2 desc';
    ChangeNumber;
    ChangeNumber_desc = 'ChangeNumber desc';
    RequirementSegment;
    RequirementSegment_desc = 'RequirementSegment desc';
    SAP__Messages;
    SAP__Messages_desc = 'SAP__Messages desc';
  };

  @assert.range : true
  type anonymous.type139 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    ScheduleLine;
    ReservationItem;
    RecordType;
    Material;
    IsMaterialProvision;
    MaterialProvisionType;
    MaterialQtyToBaseQtyNmrtr;
    MaterialQtyToBaseQtyDnmntr;
    MaterialRevisionLevel;
    MaterialCompIsVariableSized;
    MaterialComponentIsPhantomItem;
    Reservation;
    RequiredQuantity;
    RequirementDate;
    RequirementTime;
    ReservationIsFinallyIssued;
    BaseUnit;
    QuantityInEntryUnit;
    EntryUnit;
    VariableSizeItemQuantity;
    VariableSizeItemUnit;
    VariableSizeComponentUnit;
    VariableSizeComponentQuantity;
    UnitOfMeasureForSize1To3;
    Size1;
    Size2;
    Size3;
    Plant;
    LatestRequirementDate;
    OrderLevelValue;
    OrderPathValue;
    BillOfMaterialItemNumber;
    MatlCompFreeDefinedAttribute;
    BOMItemCategory;
    IsBulkMaterialComponent;
    AccountAssignmentCategory;
    InventorySpecialStockType;
    ConsumptionPosting;
    InventorySpecialStockValnType;
    DebitCreditCode;
    WithdrawnQuantity;
    QuantityIsFixed;
    ComponentScrapInPercent;
    OperationScrapInPercent;
    IsNetScrap;
    LeadTimeOffset;
    QuantityDistributionKey;
    FormulaKey;
    StorageLocation;
    ProductionSupplyArea;
    Batch;
    BOMItemDescription;
    BOMItemText2;
    ChangeNumber;
    RequirementSegment;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type140 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItem;
    _ScheduleLine;
  };

  @assert.range : true
  type anonymous.type141 : String enum {
    PurchaseOrder;
    PurchaseOrderType;
    PurchaseOrderSubtype;
    PurchasingDocumentOrigin;
    PurchasingDocumentProcessCode;
    CreatedByUser;
    CreationDate;
    PurchaseOrderDate;
    LastChangeDateTime;
    ValidityStartDate;
    ValidityEndDate;
    Language;
    PurchaseOrderDeletionCode;
    ReleaseIsNotCompleted;
    PurchasingCompletenessStatus;
    PurchasingProcessingStatus;
    PurgReleaseSequenceStatus;
    ReleaseCode;
    PurchasingReleaseStrategy;
    PurgReasonForDocCancellation;
    CompanyCode;
    PurchasingOrganization;
    PurchasingGroup;
    Supplier;
    ManualSupplierAddressID;
    SupplierAddressID;
    SupplierRespSalesPersonName;
    SupplierPhoneNumber;
    SupplyingSupplier;
    SupplyingPlant;
    InvoicingParty;
    Customer;
    PurchaseContract;
    SupplierQuotationExternalID;
    QuotationSubmissionDate;
    ItemNumberIntervalForSubItems;
    PaymentTerms;
    CashDiscount1Days;
    CashDiscount2Days;
    NetPaymentDays;
    CashDiscount1Percent;
    CashDiscount2Percent;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsVersion;
    IncotermsLocation1;
    IncotermsLocation2;
    IsIntrastatReportingRelevant;
    IsIntrastatReportingExcluded;
    CorrespncExternalReference;
    CorrespncInternalReference;
    PricingDocument;
    PricingProcedure;
    DocumentCurrency;
    ExchangeRate;
    ExchangeRateIsFixed;
    TaxReturnCountry;
    VATRegistrationCountry;
    PurgAggrgdProdCmplncSuplrSts;
    PurgAggrgdProdMarketabilitySts;
    PurgAggrgdSftyDataSheetStatus;
    PurgProdCmplncTotDngrsGoodsSts;
    PurchasingCollectiveNumber;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type142 : String enum {
    _ = '*';
    _PurchaseOrderItem;
    _PurchaseOrderNote;
    _PurchaseOrderPartner;
    _SupplierAddress;
  };

  @assert.range : true
  type anonymous.type143 : String enum {
    PurchaseOrder;
    PurchaseOrderType;
    PurchaseOrderSubtype;
    PurchasingDocumentOrigin;
    PurchasingDocumentProcessCode;
    CreatedByUser;
    CreationDate;
    PurchaseOrderDate;
    LastChangeDateTime;
    ValidityStartDate;
    ValidityEndDate;
    Language;
    PurchaseOrderDeletionCode;
    ReleaseIsNotCompleted;
    PurchasingCompletenessStatus;
    PurchasingProcessingStatus;
    PurgReleaseSequenceStatus;
    ReleaseCode;
    PurchasingReleaseStrategy;
    PurgReasonForDocCancellation;
    CompanyCode;
    PurchasingOrganization;
    PurchasingGroup;
    Supplier;
    ManualSupplierAddressID;
    SupplierAddressID;
    SupplierRespSalesPersonName;
    SupplierPhoneNumber;
    SupplyingSupplier;
    SupplyingPlant;
    InvoicingParty;
    Customer;
    PurchaseContract;
    SupplierQuotationExternalID;
    QuotationSubmissionDate;
    ItemNumberIntervalForSubItems;
    PaymentTerms;
    CashDiscount1Days;
    CashDiscount2Days;
    NetPaymentDays;
    CashDiscount1Percent;
    CashDiscount2Percent;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsVersion;
    IncotermsLocation1;
    IncotermsLocation2;
    IsIntrastatReportingRelevant;
    IsIntrastatReportingExcluded;
    CorrespncExternalReference;
    CorrespncInternalReference;
    PricingDocument;
    PricingProcedure;
    DocumentCurrency;
    ExchangeRate;
    ExchangeRateIsFixed;
    TaxReturnCountry;
    VATRegistrationCountry;
    PurgAggrgdProdCmplncSuplrSts;
    PurgAggrgdProdMarketabilitySts;
    PurgAggrgdSftyDataSheetStatus;
    PurgProdCmplncTotDngrsGoodsSts;
    PurchasingCollectiveNumber;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type144 : String enum {
    _ = '*';
    _PurchaseOrderItem;
    _PurchaseOrderNote;
    _PurchaseOrderPartner;
    _SupplierAddress;
  };

  @assert.range : true
  type anonymous.type145 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    PurchaseOrderCategory;
    DocumentCurrency;
    PurchasingDocumentDeletionCode;
    MaterialGroup;
    Material;
    MaterialType;
    SupplierMaterialNumber;
    SupplierSubrange;
    ManufacturerPartNmbr;
    Manufacturer;
    ManufacturerMaterial;
    PurchaseOrderItemText;
    ProductTypeCode;
    CompanyCode;
    Plant;
    ManualDeliveryAddressID;
    ReferenceDeliveryAddressID;
    Customer;
    Subcontractor;
    SupplierIsSubcontractor;
    CrossPlantConfigurableProduct;
    ArticleCategory;
    PlndOrderReplnmtElmntType;
    ProductPurchasePointsQtyUnit;
    ProductPurchasePointsQty;
    StorageLocation;
    PurchaseOrderQuantityUnit;
    OrderItemQtyToBaseQtyNmrtr;
    OrderItemQtyToBaseQtyDnmntr;
    NetPriceQuantity;
    IsCompletelyDelivered;
    IsFinallyInvoiced;
    GoodsReceiptIsExpected;
    InvoiceIsExpected;
    IsOrderAcknRqd;
    InvoiceIsGoodsReceiptBased;
    PurchaseContract;
    PurchaseContractItem;
    PurchaseRequisition;
    PurchaseRequisitionItem;
    RequirementTracking;
    SupplierQuotation;
    SupplierQuotationItem;
    EvaldRcptSettlmtIsAllowed;
    UnlimitedOverdeliveryIsAllowed;
    OverdelivTolrtdLmtRatioInPct;
    UnderdelivTolrtdLmtRatioInPct;
    RequisitionerName;
    PlannedDeliveryDurationInDays;
    GoodsReceiptDurationInDays;
    PartialDeliveryIsAllowed;
    ConsumptionPosting;
    ServicePerformer;
    ServicePackage;
    BaseUnit;
    PurchaseOrderItemCategory;
    ProfitCenter;
    OrderPriceUnit;
    ItemVolumeUnit;
    ItemWeightUnit;
    MultipleAcctAssgmtDistribution;
    PartialInvoiceDistribution;
    PricingDateControl;
    IsStatisticalItem;
    PurchasingParentItem;
    GoodsReceiptLatestCreationDate;
    IsReturnsItem;
    PurchasingOrderReason;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsLocation1;
    IncotermsLocation2;
    PriorSupplier;
    InternationalArticleNumber;
    IntrastatServiceCode;
    CommodityCode;
    MaterialFreightGroup;
    DiscountInKindEligibility;
    PurgItemIsBlockedForDelivery;
    SupplierConfirmationControlKey;
    PurgDocOrderAcknNumber;
    PriceIsToBePrinted;
    AccountAssignmentCategory;
    PurchasingInfoRecord;
    NetAmount;
    GrossAmount;
    EffectiveAmount;
    Subtotal1Amount;
    Subtotal2Amount;
    Subtotal3Amount;
    Subtotal4Amount;
    Subtotal5Amount;
    Subtotal6Amount;
    OrderQuantity;
    NetPriceAmount;
    ItemVolume;
    ItemGrossWeight;
    ItemNetWeight;
    OrderPriceUnitToOrderUnitNmrtr;
    OrdPriceUnitToOrderUnitDnmntr;
    GoodsReceiptIsNonValuated;
    IsToBeAcceptedAtOrigin;
    TaxCode;
    TaxJurisdiction;
    TaxCountry;
    TaxDeterminationDate;
    ShippingInstruction;
    NonDeductibleInputTaxAmount;
    StockType;
    ValuationType;
    ValuationCategory;
    ItemIsRejectedBySupplier;
    PurgDocPriceDate;
    PurchasingInfoRecordUpdateCode;
    InventorySpecialStockType;
    DeliveryDocumentType;
    IssuingStorageLocation;
    AllocationTable;
    AllocationTableItem;
    RetailPromotion;
    PurgConfigurableItemNumber;
    PurgDocAggrgdSubitemCategory;
    PurgExternalSortNumber;
    Batch;
    PurchasingItemIsFreeOfCharge;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    ExpectedOverallLimitAmount;
    OverallLimitAmount;
    PurContractForOverallLimit;
    PurContractItemForOverallLimit;
    PurgProdCmplncSupplierStatus;
    PurgProductMarketabilityStatus;
    PurgSafetyDataSheetStatus;
    PurgProdCmplncDngrsGoodsStatus;
    BR_MaterialOrigin;
    BR_MaterialUsage;
    BR_CFOPCategory;
    BR_NCM;
    ConsumptionTaxCtrlCode;
    BR_IsProducedInHouse;
    ProductSeasonYear;
    ProductSeason;
    ProductCollection;
    ProductTheme;
    SeasonCompletenessStatus;
    ShippingGroupRule;
    ShippingGroupNumber;
    ProductCharacteristic1;
    ProductCharacteristic2;
    ProductCharacteristic3;
    PurgDocSubitemCategory;
    DiversionStatus;
    ReferenceDocumentNumber;
    ReferenceDocumentItem;
    PurchaseOrderReferenceType;
    RefDocSchdLnNmbrForTrcblyInPO;
    ItemHasValueAddedService;
    ValAddedSrvcParentItmNumber;
    StockSegment;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type146 : String enum {
    _ = '*';
    _DeliveryAddress;
    _POItemValueAddedService;
    _PurchaseOrder;
    _PurchaseOrderInvoicingPlan;
    _PurchaseOrderItemNote;
    _PurchaseOrderItemReturn;
    _PurchaseOrderScheduleLineTP;
    _PurOrdAccountAssignment;
    _PurOrdPricingElement;
  };

  @assert.range : true
  type anonymous.type147 : String enum {
    PurchaseOrder;
    PurchaseOrder_desc = 'PurchaseOrder desc';
    PurchaseOrderItem;
    PurchaseOrderItem_desc = 'PurchaseOrderItem desc';
    PricingDocument;
    PricingDocument_desc = 'PricingDocument desc';
    PricingDocumentItem;
    PricingDocumentItem_desc = 'PricingDocumentItem desc';
    PricingProcedureStep;
    PricingProcedureStep_desc = 'PricingProcedureStep desc';
    PricingProcedureCounter;
    PricingProcedureCounter_desc = 'PricingProcedureCounter desc';
    ConditionApplication;
    ConditionApplication_desc = 'ConditionApplication desc';
    ConditionType;
    ConditionType_desc = 'ConditionType desc';
    PriceConditionDeterminationDte;
    PriceConditionDeterminationDte_desc = 'PriceConditionDeterminationDte desc';
    ConditionCalculationType;
    ConditionCalculationType_desc = 'ConditionCalculationType desc';
    ConditionBaseAmount;
    ConditionBaseAmount_desc = 'ConditionBaseAmount desc';
    ConditionBaseValue;
    ConditionBaseValue_desc = 'ConditionBaseValue desc';
    ConditionRateAmount;
    ConditionRateAmount_desc = 'ConditionRateAmount desc';
    ConditionRateRatio;
    ConditionRateRatio_desc = 'ConditionRateRatio desc';
    ConditionRateRatioUnit;
    ConditionRateRatioUnit_desc = 'ConditionRateRatioUnit desc';
    ConditionCurrency;
    ConditionCurrency_desc = 'ConditionCurrency desc';
    PriceDetnExchangeRate;
    PriceDetnExchangeRate_desc = 'PriceDetnExchangeRate desc';
    ConditionQuantity;
    ConditionQuantity_desc = 'ConditionQuantity desc';
    ConditionQuantityUnit;
    ConditionQuantityUnit_desc = 'ConditionQuantityUnit desc';
    ConditionToBaseQtyNmrtr;
    ConditionToBaseQtyNmrtr_desc = 'ConditionToBaseQtyNmrtr desc';
    ConditionToBaseQtyDnmntr;
    ConditionToBaseQtyDnmntr_desc = 'ConditionToBaseQtyDnmntr desc';
    ConditionCategory;
    ConditionCategory_desc = 'ConditionCategory desc';
    ConditionIsForStatistics;
    ConditionIsForStatistics_desc = 'ConditionIsForStatistics desc';
    PricingScaleType;
    PricingScaleType_desc = 'PricingScaleType desc';
    IsRelevantForAccrual;
    IsRelevantForAccrual_desc = 'IsRelevantForAccrual desc';
    CndnIsRelevantForInvoiceList;
    CndnIsRelevantForInvoiceList_desc = 'CndnIsRelevantForInvoiceList desc';
    ConditionOrigin;
    ConditionOrigin_desc = 'ConditionOrigin desc';
    IsGroupCondition;
    IsGroupCondition_desc = 'IsGroupCondition desc';
    AccessNumberOfAccessSequence;
    AccessNumberOfAccessSequence_desc = 'AccessNumberOfAccessSequence desc';
    ConditionRecord;
    ConditionRecord_desc = 'ConditionRecord desc';
    ConditionSequentialNumber;
    ConditionSequentialNumber_desc = 'ConditionSequentialNumber desc';
    AccountKeyForGLAccount;
    AccountKeyForGLAccount_desc = 'AccountKeyForGLAccount desc';
    GLAccount;
    GLAccount_desc = 'GLAccount desc';
    TaxCode;
    TaxCode_desc = 'TaxCode desc';
    AcctKeyForAccrualsGLAccount;
    AcctKeyForAccrualsGLAccount_desc = 'AcctKeyForAccrualsGLAccount desc';
    AccrualsGLAccount;
    AccrualsGLAccount_desc = 'AccrualsGLAccount desc';
    WithholdingTaxCode;
    WithholdingTaxCode_desc = 'WithholdingTaxCode desc';
    FreightSupplier;
    FreightSupplier_desc = 'FreightSupplier desc';
    CndnRoundingOffDiffAmount;
    CndnRoundingOffDiffAmount_desc = 'CndnRoundingOffDiffAmount desc';
    ConditionAmount;
    ConditionAmount_desc = 'ConditionAmount desc';
    TransactionCurrency;
    TransactionCurrency_desc = 'TransactionCurrency desc';
    ConditionControl;
    ConditionControl_desc = 'ConditionControl desc';
    ConditionInactiveReason;
    ConditionInactiveReason_desc = 'ConditionInactiveReason desc';
    ConditionClass;
    ConditionClass_desc = 'ConditionClass desc';
    PrcgProcedureCounterForHeader;
    PrcgProcedureCounterForHeader_desc = 'PrcgProcedureCounterForHeader desc';
    FactorForConditionBasisValue;
    FactorForConditionBasisValue_desc = 'FactorForConditionBasisValue desc';
    StructureCondition;
    StructureCondition_desc = 'StructureCondition desc';
    PeriodFactorForCndnBasisValue;
    PeriodFactorForCndnBasisValue_desc = 'PeriodFactorForCndnBasisValue desc';
    PricingScaleBasis;
    PricingScaleBasis_desc = 'PricingScaleBasis desc';
    ConditionScaleBasisValue;
    ConditionScaleBasisValue_desc = 'ConditionScaleBasisValue desc';
    ConditionScaleBasisUnit;
    ConditionScaleBasisUnit_desc = 'ConditionScaleBasisUnit desc';
    ConditionScaleBasisCurrency;
    ConditionScaleBasisCurrency_desc = 'ConditionScaleBasisCurrency desc';
    ConditionAlternativeCurrency;
    ConditionAlternativeCurrency_desc = 'ConditionAlternativeCurrency desc';
    ConditionAmountInLocalCrcy;
    ConditionAmountInLocalCrcy_desc = 'ConditionAmountInLocalCrcy desc';
    CndnIsRelevantForIntcoBilling;
    CndnIsRelevantForIntcoBilling_desc = 'CndnIsRelevantForIntcoBilling desc';
    ConditionIsManuallyChanged;
    ConditionIsManuallyChanged_desc = 'ConditionIsManuallyChanged desc';
    BillingPriceSource;
    BillingPriceSource_desc = 'BillingPriceSource desc';
    TaxJurisdictionLevel;
    TaxJurisdictionLevel_desc = 'TaxJurisdictionLevel desc';
    ConditionByteSequence;
    ConditionByteSequence_desc = 'ConditionByteSequence desc';
    CndnIsRelevantForLimitValue;
    CndnIsRelevantForLimitValue_desc = 'CndnIsRelevantForLimitValue desc';
    ConditionBasisLimitExceeded;
    ConditionBasisLimitExceeded_desc = 'ConditionBasisLimitExceeded desc';
    ConditionAmountLimitExceeded;
    ConditionAmountLimitExceeded_desc = 'ConditionAmountLimitExceeded desc';
    CumulatedConditionBasisValue;
    CumulatedConditionBasisValue_desc = 'CumulatedConditionBasisValue desc';
    CustomerRebateRecipient;
    CustomerRebateRecipient_desc = 'CustomerRebateRecipient desc';
    ConditionIsForConfiguration;
    ConditionIsForConfiguration_desc = 'ConditionIsForConfiguration desc';
    VariantCondition;
    VariantCondition_desc = 'VariantCondition desc';
    ConditionAcctAssgmtRelevance;
    ConditionAcctAssgmtRelevance_desc = 'ConditionAcctAssgmtRelevance desc';
    ConditionMatrixMaintRelevance;
    ConditionMatrixMaintRelevance_desc = 'ConditionMatrixMaintRelevance desc';
    ConfigblParametersAndFormulas;
    ConfigblParametersAndFormulas_desc = 'ConfigblParametersAndFormulas desc';
    ConditionAdjustedQuantity;
    ConditionAdjustedQuantity_desc = 'ConditionAdjustedQuantity desc';
    ConditionTypeName;
    ConditionTypeName_desc = 'ConditionTypeName desc';
    ConditionBaseValueIntlUnit;
    ConditionBaseValueIntlUnit_desc = 'ConditionBaseValueIntlUnit desc';
    ConditionBaseValueUnit;
    ConditionBaseValueUnit_desc = 'ConditionBaseValueUnit desc';
    ConditionRateValueIntlUnit;
    ConditionRateValueIntlUnit_desc = 'ConditionRateValueIntlUnit desc';
    ConditionRateValueUnit;
    ConditionRateValueUnit_desc = 'ConditionRateValueUnit desc';
    TaxCodeName;
    TaxCodeName_desc = 'TaxCodeName desc';
    ConditionIsDeletable;
    ConditionIsDeletable_desc = 'ConditionIsDeletable desc';
    PricingProcedure;
    PricingProcedure_desc = 'PricingProcedure desc';
    SuperordinateDocument;
    SuperordinateDocument_desc = 'SuperordinateDocument desc';
    SuperordinateDocumentItem;
    SuperordinateDocumentItem_desc = 'SuperordinateDocumentItem desc';
    SAP__Messages;
    SAP__Messages_desc = 'SAP__Messages desc';
  };

  @assert.range : true
  type anonymous.type148 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    PricingDocument;
    PricingDocumentItem;
    PricingProcedureStep;
    PricingProcedureCounter;
    ConditionApplication;
    ConditionType;
    PriceConditionDeterminationDte;
    ConditionCalculationType;
    ConditionBaseAmount;
    ConditionBaseValue;
    ConditionRateAmount;
    ConditionRateRatio;
    ConditionRateRatioUnit;
    ConditionCurrency;
    PriceDetnExchangeRate;
    ConditionQuantity;
    ConditionQuantityUnit;
    ConditionToBaseQtyNmrtr;
    ConditionToBaseQtyDnmntr;
    ConditionCategory;
    ConditionIsForStatistics;
    PricingScaleType;
    IsRelevantForAccrual;
    CndnIsRelevantForInvoiceList;
    ConditionOrigin;
    IsGroupCondition;
    AccessNumberOfAccessSequence;
    ConditionRecord;
    ConditionSequentialNumber;
    AccountKeyForGLAccount;
    GLAccount;
    TaxCode;
    AcctKeyForAccrualsGLAccount;
    AccrualsGLAccount;
    WithholdingTaxCode;
    FreightSupplier;
    CndnRoundingOffDiffAmount;
    ConditionAmount;
    TransactionCurrency;
    ConditionControl;
    ConditionInactiveReason;
    ConditionClass;
    PrcgProcedureCounterForHeader;
    FactorForConditionBasisValue;
    StructureCondition;
    PeriodFactorForCndnBasisValue;
    PricingScaleBasis;
    ConditionScaleBasisValue;
    ConditionScaleBasisUnit;
    ConditionScaleBasisCurrency;
    ConditionAlternativeCurrency;
    ConditionAmountInLocalCrcy;
    CndnIsRelevantForIntcoBilling;
    ConditionIsManuallyChanged;
    BillingPriceSource;
    TaxJurisdictionLevel;
    ConditionByteSequence;
    CndnIsRelevantForLimitValue;
    ConditionBasisLimitExceeded;
    ConditionAmountLimitExceeded;
    CumulatedConditionBasisValue;
    CustomerRebateRecipient;
    ConditionIsForConfiguration;
    VariantCondition;
    ConditionAcctAssgmtRelevance;
    ConditionMatrixMaintRelevance;
    ConfigblParametersAndFormulas;
    ConditionAdjustedQuantity;
    ConditionTypeName;
    ConditionBaseValueIntlUnit;
    ConditionBaseValueUnit;
    ConditionRateValueIntlUnit;
    ConditionRateValueUnit;
    TaxCodeName;
    ConditionIsDeletable;
    PricingProcedure;
    SuperordinateDocument;
    SuperordinateDocumentItem;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type149 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItem;
  };

  @assert.range : true
  type anonymous.type150 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    PricingDocument;
    PricingDocumentItem;
    PricingProcedureStep;
    PricingProcedureCounter;
    ConditionApplication;
    ConditionType;
    PriceConditionDeterminationDte;
    ConditionCalculationType;
    ConditionBaseAmount;
    ConditionBaseValue;
    ConditionRateAmount;
    ConditionRateRatio;
    ConditionRateRatioUnit;
    ConditionCurrency;
    PriceDetnExchangeRate;
    ConditionQuantity;
    ConditionQuantityUnit;
    ConditionToBaseQtyNmrtr;
    ConditionToBaseQtyDnmntr;
    ConditionCategory;
    ConditionIsForStatistics;
    PricingScaleType;
    IsRelevantForAccrual;
    CndnIsRelevantForInvoiceList;
    ConditionOrigin;
    IsGroupCondition;
    AccessNumberOfAccessSequence;
    ConditionRecord;
    ConditionSequentialNumber;
    AccountKeyForGLAccount;
    GLAccount;
    TaxCode;
    AcctKeyForAccrualsGLAccount;
    AccrualsGLAccount;
    WithholdingTaxCode;
    FreightSupplier;
    CndnRoundingOffDiffAmount;
    ConditionAmount;
    TransactionCurrency;
    ConditionControl;
    ConditionInactiveReason;
    ConditionClass;
    PrcgProcedureCounterForHeader;
    FactorForConditionBasisValue;
    StructureCondition;
    PeriodFactorForCndnBasisValue;
    PricingScaleBasis;
    ConditionScaleBasisValue;
    ConditionScaleBasisUnit;
    ConditionScaleBasisCurrency;
    ConditionAlternativeCurrency;
    ConditionAmountInLocalCrcy;
    CndnIsRelevantForIntcoBilling;
    ConditionIsManuallyChanged;
    BillingPriceSource;
    TaxJurisdictionLevel;
    ConditionByteSequence;
    CndnIsRelevantForLimitValue;
    ConditionBasisLimitExceeded;
    ConditionAmountLimitExceeded;
    CumulatedConditionBasisValue;
    CustomerRebateRecipient;
    ConditionIsForConfiguration;
    VariantCondition;
    ConditionAcctAssgmtRelevance;
    ConditionMatrixMaintRelevance;
    ConfigblParametersAndFormulas;
    ConditionAdjustedQuantity;
    ConditionTypeName;
    ConditionBaseValueIntlUnit;
    ConditionBaseValueUnit;
    ConditionRateValueIntlUnit;
    ConditionRateValueUnit;
    TaxCodeName;
    ConditionIsDeletable;
    PricingProcedure;
    SuperordinateDocument;
    SuperordinateDocumentItem;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type151 : String enum {
    _ = '*';
    _PurchaseOrder;
    _PurchaseOrderItem;
  };

  @assert.range : true
  type anonymous.type152 : String enum {
    PurchaseOrder;
    PurchaseOrderType;
    PurchaseOrderSubtype;
    PurchasingDocumentOrigin;
    PurchasingDocumentProcessCode;
    CreatedByUser;
    CreationDate;
    PurchaseOrderDate;
    LastChangeDateTime;
    ValidityStartDate;
    ValidityEndDate;
    Language;
    PurchaseOrderDeletionCode;
    ReleaseIsNotCompleted;
    PurchasingCompletenessStatus;
    PurchasingProcessingStatus;
    PurgReleaseSequenceStatus;
    ReleaseCode;
    PurchasingReleaseStrategy;
    PurgReasonForDocCancellation;
    CompanyCode;
    PurchasingOrganization;
    PurchasingGroup;
    Supplier;
    ManualSupplierAddressID;
    SupplierAddressID;
    SupplierRespSalesPersonName;
    SupplierPhoneNumber;
    SupplyingSupplier;
    SupplyingPlant;
    InvoicingParty;
    Customer;
    PurchaseContract;
    SupplierQuotationExternalID;
    QuotationSubmissionDate;
    ItemNumberIntervalForSubItems;
    PaymentTerms;
    CashDiscount1Days;
    CashDiscount2Days;
    NetPaymentDays;
    CashDiscount1Percent;
    CashDiscount2Percent;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsVersion;
    IncotermsLocation1;
    IncotermsLocation2;
    IsIntrastatReportingRelevant;
    IsIntrastatReportingExcluded;
    CorrespncExternalReference;
    CorrespncInternalReference;
    PricingDocument;
    PricingProcedure;
    DocumentCurrency;
    ExchangeRate;
    ExchangeRateIsFixed;
    TaxReturnCountry;
    VATRegistrationCountry;
    PurgAggrgdProdCmplncSuplrSts;
    PurgAggrgdProdMarketabilitySts;
    PurgAggrgdSftyDataSheetStatus;
    PurgProdCmplncTotDngrsGoodsSts;
    PurchasingCollectiveNumber;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type153 : String enum {
    _ = '*';
    _PurchaseOrderItem;
    _PurchaseOrderNote;
    _PurchaseOrderPartner;
    _SupplierAddress;
  };

  @assert.range : true
  type anonymous.type154 : String enum {
    PurchaseOrder;
    PurchaseOrderItem;
    PurchaseOrderCategory;
    DocumentCurrency;
    PurchasingDocumentDeletionCode;
    MaterialGroup;
    Material;
    MaterialType;
    SupplierMaterialNumber;
    SupplierSubrange;
    ManufacturerPartNmbr;
    Manufacturer;
    ManufacturerMaterial;
    PurchaseOrderItemText;
    ProductTypeCode;
    CompanyCode;
    Plant;
    ManualDeliveryAddressID;
    ReferenceDeliveryAddressID;
    Customer;
    Subcontractor;
    SupplierIsSubcontractor;
    CrossPlantConfigurableProduct;
    ArticleCategory;
    PlndOrderReplnmtElmntType;
    ProductPurchasePointsQtyUnit;
    ProductPurchasePointsQty;
    StorageLocation;
    PurchaseOrderQuantityUnit;
    OrderItemQtyToBaseQtyNmrtr;
    OrderItemQtyToBaseQtyDnmntr;
    NetPriceQuantity;
    IsCompletelyDelivered;
    IsFinallyInvoiced;
    GoodsReceiptIsExpected;
    InvoiceIsExpected;
    IsOrderAcknRqd;
    InvoiceIsGoodsReceiptBased;
    PurchaseContract;
    PurchaseContractItem;
    PurchaseRequisition;
    PurchaseRequisitionItem;
    RequirementTracking;
    SupplierQuotation;
    SupplierQuotationItem;
    EvaldRcptSettlmtIsAllowed;
    UnlimitedOverdeliveryIsAllowed;
    OverdelivTolrtdLmtRatioInPct;
    UnderdelivTolrtdLmtRatioInPct;
    RequisitionerName;
    PlannedDeliveryDurationInDays;
    GoodsReceiptDurationInDays;
    PartialDeliveryIsAllowed;
    ConsumptionPosting;
    ServicePerformer;
    ServicePackage;
    BaseUnit;
    PurchaseOrderItemCategory;
    ProfitCenter;
    OrderPriceUnit;
    ItemVolumeUnit;
    ItemWeightUnit;
    MultipleAcctAssgmtDistribution;
    PartialInvoiceDistribution;
    PricingDateControl;
    IsStatisticalItem;
    PurchasingParentItem;
    GoodsReceiptLatestCreationDate;
    IsReturnsItem;
    PurchasingOrderReason;
    IncotermsClassification;
    IncotermsTransferLocation;
    IncotermsLocation1;
    IncotermsLocation2;
    PriorSupplier;
    InternationalArticleNumber;
    IntrastatServiceCode;
    CommodityCode;
    MaterialFreightGroup;
    DiscountInKindEligibility;
    PurgItemIsBlockedForDelivery;
    SupplierConfirmationControlKey;
    PurgDocOrderAcknNumber;
    PriceIsToBePrinted;
    AccountAssignmentCategory;
    PurchasingInfoRecord;
    NetAmount;
    GrossAmount;
    EffectiveAmount;
    Subtotal1Amount;
    Subtotal2Amount;
    Subtotal3Amount;
    Subtotal4Amount;
    Subtotal5Amount;
    Subtotal6Amount;
    OrderQuantity;
    NetPriceAmount;
    ItemVolume;
    ItemGrossWeight;
    ItemNetWeight;
    OrderPriceUnitToOrderUnitNmrtr;
    OrdPriceUnitToOrderUnitDnmntr;
    GoodsReceiptIsNonValuated;
    IsToBeAcceptedAtOrigin;
    TaxCode;
    TaxJurisdiction;
    TaxCountry;
    TaxDeterminationDate;
    ShippingInstruction;
    NonDeductibleInputTaxAmount;
    StockType;
    ValuationType;
    ValuationCategory;
    ItemIsRejectedBySupplier;
    PurgDocPriceDate;
    PurchasingInfoRecordUpdateCode;
    InventorySpecialStockType;
    DeliveryDocumentType;
    IssuingStorageLocation;
    AllocationTable;
    AllocationTableItem;
    RetailPromotion;
    PurgConfigurableItemNumber;
    PurgDocAggrgdSubitemCategory;
    PurgExternalSortNumber;
    Batch;
    PurchasingItemIsFreeOfCharge;
    DownPaymentType;
    DownPaymentPercentageOfTotAmt;
    DownPaymentAmount;
    DownPaymentDueDate;
    ExpectedOverallLimitAmount;
    OverallLimitAmount;
    PurContractForOverallLimit;
    PurContractItemForOverallLimit;
    PurgProdCmplncSupplierStatus;
    PurgProductMarketabilityStatus;
    PurgSafetyDataSheetStatus;
    PurgProdCmplncDngrsGoodsStatus;
    BR_MaterialOrigin;
    BR_MaterialUsage;
    BR_CFOPCategory;
    BR_NCM;
    ConsumptionTaxCtrlCode;
    BR_IsProducedInHouse;
    ProductSeasonYear;
    ProductSeason;
    ProductCollection;
    ProductTheme;
    SeasonCompletenessStatus;
    ShippingGroupRule;
    ShippingGroupNumber;
    ProductCharacteristic1;
    ProductCharacteristic2;
    ProductCharacteristic3;
    PurgDocSubitemCategory;
    DiversionStatus;
    ReferenceDocumentNumber;
    ReferenceDocumentItem;
    PurchaseOrderReferenceType;
    RefDocSchdLnNmbrForTrcblyInPO;
    ItemHasValueAddedService;
    ValAddedSrvcParentItmNumber;
    StockSegment;
    SAP__Messages;
  };

  @assert.range : true
  type anonymous.type155 : String enum {
    _ = '*';
    _DeliveryAddress;
    _POItemValueAddedService;
    _PurchaseOrder;
    _PurchaseOrderInvoicingPlan;
    _PurchaseOrderItemNote;
    _PurchaseOrderItemReturn;
    _PurchaseOrderScheduleLineTP;
    _PurOrdAccountAssignment;
    _PurOrdPricingElement;
  };
};

@title : 'Supplier Address'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderSupplierAddress_Type {
  @title : 'Address Number'
  SupplierAddressID : String(10);
  @title : 'Purchase Order'
  @description : 'Purchase Order Number'
  PurchaseOrder : String(10);
  @title : 'Address Number'
  AddressID : String(10);
  @title : 'Person Number'
  AddressPersonID : String(10);
  @title : 'Address Version'
  @description : 'Version ID for International Addresses'
  AddressRepresentationCode : String(1);
  @title : 'Language Key'
  CorrespondenceLanguage : String(2);
  @title : 'Comm. Method'
  @description : 'Communication Method (Key) (Business Address Services)'
  PrfrdCommMediumType : String(3);
  @title : 'Full Name'
  @description : 'Full Name of Person'
  AddresseeFullName : String(80);
  @title : 'Name'
  @description : 'Name 1'
  OrganizationName1 : String(40);
  @title : 'Name 2'
  OrganizationName2 : String(40);
  @title : 'Name 3'
  OrganizationName3 : String(40);
  @title : 'Name 4'
  OrganizationName4 : String(40);
  @title : 'Search Term 1'
  AddressSearchTerm1 : String(20);
  @title : 'Search Term 2'
  AddressSearchTerm2 : String(20);
  @title : 'City'
  CityName : String(40);
  @title : 'District'
  DistrictName : String(40);
  @title : 'Different City'
  @description : 'City (different from postal city)'
  VillageName : String(40);
  @title : 'Postal Code'
  @description : 'City postal code'
  PostalCode : String(10);
  @title : 'Company Postal Code'
  @description : 'Company Postal Code (for Large Customers)'
  CompanyPostalCode : String(10);
  @title : 'Street'
  StreetName : String(60);
  @title : 'Street 2'
  StreetPrefixName1 : String(40);
  @title : 'Street 3'
  StreetPrefixName2 : String(40);
  @title : 'Street 4'
  StreetSuffixName1 : String(40);
  @title : 'Street 5'
  StreetSuffixName2 : String(40);
  @title : 'House Number'
  HouseNumber : String(10);
  @title : 'Supplement'
  @description : 'House number supplement'
  HouseNumberSupplementText : String(10);
  @title : 'Building Code'
  @description : 'Building (Number or Code)'
  Building : String(20);
  @title : 'Floor'
  @description : 'Floor in building'
  Floor : String(10);
  @title : 'Room Number'
  @description : 'Room or Apartment Number'
  RoomNumber : String(10);
  @title : 'Country/Region Key'
  Country : String(3);
  @title : 'Region'
  @description : 'Region (State, Province, County)'
  Region : String(3);
  @title : 'Title Key'
  @description : 'Form-of-Address Key'
  FormOfAddress : String(4);
  @title : 'Tax Jurisdiction'
  TaxJurisdiction : String(15);
  @title : 'Transportation Zone'
  @description : 'Transportation zone to or from which the goods are delivered'
  TransportZone : String(10);
  @title : 'PO Box'
  POBox : String(10);
  @title : 'PO Box w/o No.'
  @description : 'Flag: PO Box Without Number'
  POBoxIsWithoutNumber : Boolean;
  @title : 'PO Box Postal Code'
  POBoxPostalCode : String(10);
  @title : 'PO Box Lobby'
  POBoxLobbyName : String(40);
  @title : 'PO Box City'
  @description : 'PO Box city'
  POBoxDeviatingCityName : String(40);
  @title : 'PO Box Region'
  @description : 'Region for PO Box (Country/Region, State, Province, ...)'
  POBoxDeviatingRegion : String(3);
  @title : 'PO Box Ctry/Region'
  @description : 'PO Box of Country/Region'
  POBoxDeviatingCountry : String(3);
  @title : 'c/o'
  @description : 'c/o name'
  CareOfName : String(40);
  @title : 'Delvry Serv Type'
  @description : 'Type of Delivery Service'
  DeliveryServiceTypeCode : String(4);
  @title : 'Delivery Service No.'
  @description : 'Number of Delivery Service'
  DeliveryServiceNumber : String(10);
  @title : 'Time Zone'
  @description : 'Address Time Zone'
  AddressTimeZone : String(6);
  @title : 'E-Mail Address'
  EmailAddress : String(241);
  @title : 'Test stat./City file'
  @description : 'City file test status'
  RegionalStructureCheckStatus : String(1);
  _PurchaseOrderTP : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;
};

@title : 'Supplier Address (for create)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderSupplierAddress_Type_create {
  @title : 'Address Number'
  @mandatory : true
  SupplierAddressID : String(10);
  @title : 'Purchase Order'
  @description : 'Purchase Order Number'
  @mandatory : true
  PurchaseOrder : String(10);
  @title : 'Address Number'
  AddressID : String(10);
  @title : 'Person Number'
  AddressPersonID : String(10);
  @title : 'Address Version'
  @description : 'Version ID for International Addresses'
  AddressRepresentationCode : String(1);
  @title : 'Language Key'
  CorrespondenceLanguage : String(2);
  @title : 'Comm. Method'
  @description : 'Communication Method (Key) (Business Address Services)'
  PrfrdCommMediumType : String(3);
  @title : 'Full Name'
  @description : 'Full Name of Person'
  AddresseeFullName : String(80);
  @title : 'Name'
  @description : 'Name 1'
  OrganizationName1 : String(40);
  @title : 'Name 2'
  OrganizationName2 : String(40);
  @title : 'Name 3'
  OrganizationName3 : String(40);
  @title : 'Name 4'
  OrganizationName4 : String(40);
  @title : 'Search Term 1'
  AddressSearchTerm1 : String(20);
  @title : 'Search Term 2'
  AddressSearchTerm2 : String(20);
  @title : 'City'
  CityName : String(40);
  @title : 'District'
  DistrictName : String(40);
  @title : 'Different City'
  @description : 'City (different from postal city)'
  VillageName : String(40);
  @title : 'Postal Code'
  @description : 'City postal code'
  PostalCode : String(10);
  @title : 'Company Postal Code'
  @description : 'Company Postal Code (for Large Customers)'
  CompanyPostalCode : String(10);
  @title : 'Street'
  StreetName : String(60);
  @title : 'Street 2'
  StreetPrefixName1 : String(40);
  @title : 'Street 3'
  StreetPrefixName2 : String(40);
  @title : 'Street 4'
  StreetSuffixName1 : String(40);
  @title : 'Street 5'
  StreetSuffixName2 : String(40);
  @title : 'House Number'
  HouseNumber : String(10);
  @title : 'Supplement'
  @description : 'House number supplement'
  HouseNumberSupplementText : String(10);
  @title : 'Building Code'
  @description : 'Building (Number or Code)'
  Building : String(20);
  @title : 'Floor'
  @description : 'Floor in building'
  Floor : String(10);
  @title : 'Room Number'
  @description : 'Room or Apartment Number'
  RoomNumber : String(10);
  @title : 'Country/Region Key'
  Country : String(3);
  @title : 'Region'
  @description : 'Region (State, Province, County)'
  Region : String(3);
  @title : 'Title Key'
  @description : 'Form-of-Address Key'
  FormOfAddress : String(4);
  @title : 'Tax Jurisdiction'
  TaxJurisdiction : String(15);
  @title : 'Transportation Zone'
  @description : 'Transportation zone to or from which the goods are delivered'
  TransportZone : String(10);
  @title : 'PO Box'
  POBox : String(10);
  @title : 'PO Box w/o No.'
  @description : 'Flag: PO Box Without Number'
  POBoxIsWithoutNumber : Boolean;
  @title : 'PO Box Postal Code'
  POBoxPostalCode : String(10);
  @title : 'PO Box Lobby'
  POBoxLobbyName : String(40);
  @title : 'PO Box City'
  @description : 'PO Box city'
  POBoxDeviatingCityName : String(40);
  @title : 'PO Box Region'
  @description : 'Region for PO Box (Country/Region, State, Province, ...)'
  POBoxDeviatingRegion : String(3);
  @title : 'PO Box Ctry/Region'
  @description : 'PO Box of Country/Region'
  POBoxDeviatingCountry : String(3);
  @title : 'c/o'
  @description : 'c/o name'
  CareOfName : String(40);
  @title : 'Delvry Serv Type'
  @description : 'Type of Delivery Service'
  DeliveryServiceTypeCode : String(4);
  @title : 'Delivery Service No.'
  @description : 'Number of Delivery Service'
  DeliveryServiceNumber : String(10);
  @title : 'Time Zone'
  @description : 'Address Time Zone'
  AddressTimeZone : String(6);
  @title : 'E-Mail Address'
  EmailAddress : String(241);
  @title : 'Test stat./City file'
  @description : 'City file test status'
  RegionalStructureCheckStatus : String(1);
  _PurchaseOrderTP : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type_create;
};

@title : 'Supplier Address (for update)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderSupplierAddress_Type_update {
  @title : 'Address Number'
  AddressID : String(10);
  @title : 'Person Number'
  AddressPersonID : String(10);
  @title : 'Address Version'
  @description : 'Version ID for International Addresses'
  AddressRepresentationCode : String(1);
  @title : 'Language Key'
  CorrespondenceLanguage : String(2);
  @title : 'Comm. Method'
  @description : 'Communication Method (Key) (Business Address Services)'
  PrfrdCommMediumType : String(3);
  @title : 'Full Name'
  @description : 'Full Name of Person'
  AddresseeFullName : String(80);
  @title : 'Name'
  @description : 'Name 1'
  OrganizationName1 : String(40);
  @title : 'Name 2'
  OrganizationName2 : String(40);
  @title : 'Name 3'
  OrganizationName3 : String(40);
  @title : 'Name 4'
  OrganizationName4 : String(40);
  @title : 'Search Term 1'
  AddressSearchTerm1 : String(20);
  @title : 'Search Term 2'
  AddressSearchTerm2 : String(20);
  @title : 'City'
  CityName : String(40);
  @title : 'District'
  DistrictName : String(40);
  @title : 'Different City'
  @description : 'City (different from postal city)'
  VillageName : String(40);
  @title : 'Postal Code'
  @description : 'City postal code'
  PostalCode : String(10);
  @title : 'Company Postal Code'
  @description : 'Company Postal Code (for Large Customers)'
  CompanyPostalCode : String(10);
  @title : 'Street'
  StreetName : String(60);
  @title : 'Street 2'
  StreetPrefixName1 : String(40);
  @title : 'Street 3'
  StreetPrefixName2 : String(40);
  @title : 'Street 4'
  StreetSuffixName1 : String(40);
  @title : 'Street 5'
  StreetSuffixName2 : String(40);
  @title : 'House Number'
  HouseNumber : String(10);
  @title : 'Supplement'
  @description : 'House number supplement'
  HouseNumberSupplementText : String(10);
  @title : 'Building Code'
  @description : 'Building (Number or Code)'
  Building : String(20);
  @title : 'Floor'
  @description : 'Floor in building'
  Floor : String(10);
  @title : 'Room Number'
  @description : 'Room or Apartment Number'
  RoomNumber : String(10);
  @title : 'Country/Region Key'
  Country : String(3);
  @title : 'Region'
  @description : 'Region (State, Province, County)'
  Region : String(3);
  @title : 'Title Key'
  @description : 'Form-of-Address Key'
  FormOfAddress : String(4);
  @title : 'Tax Jurisdiction'
  TaxJurisdiction : String(15);
  @title : 'Transportation Zone'
  @description : 'Transportation zone to or from which the goods are delivered'
  TransportZone : String(10);
  @title : 'PO Box'
  POBox : String(10);
  @title : 'PO Box w/o No.'
  @description : 'Flag: PO Box Without Number'
  POBoxIsWithoutNumber : Boolean;
  @title : 'PO Box Postal Code'
  POBoxPostalCode : String(10);
  @title : 'PO Box Lobby'
  POBoxLobbyName : String(40);
  @title : 'PO Box City'
  @description : 'PO Box city'
  POBoxDeviatingCityName : String(40);
  @title : 'PO Box Region'
  @description : 'Region for PO Box (Country/Region, State, Province, ...)'
  POBoxDeviatingRegion : String(3);
  @title : 'PO Box Ctry/Region'
  @description : 'PO Box of Country/Region'
  POBoxDeviatingCountry : String(3);
  @title : 'c/o'
  @description : 'c/o name'
  CareOfName : String(40);
  @title : 'Delvry Serv Type'
  @description : 'Type of Delivery Service'
  DeliveryServiceTypeCode : String(4);
  @title : 'Delivery Service No.'
  @description : 'Number of Delivery Service'
  DeliveryServiceNumber : String(10);
  @title : 'Time Zone'
  @description : 'Address Time Zone'
  AddressTimeZone : String(6);
  @title : 'E-Mail Address'
  EmailAddress : String(241);
  @title : 'Test stat./City file'
  @description : 'City file test status'
  RegionalStructureCheckStatus : String(1);
};

@title : 'Return Purchase Order Item'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItemReturn_Type {
  @title : 'Purchase Order'
  @description : 'Purchase Order Number'
  PurchaseOrder : String(10);
  @title : 'Purchase Order Item'
  @description : 'Item Number of Purchase Order'
  PurchaseOrderItem : String(5);
  @title : 'Document Item'
  @description : 'Concatenation of EBELN and EBELP'
  PurchaseOrderItemUniqueID : String(15);
  @title : 'Plant'
  Plant : String(4);
  @title : 'Follow-Up Activity'
  @description : 'Follow-Up Activity Code'
  ReturnsFollowUpActivity : String(4);
  @title : 'Rejection Indicator'
  ItemIsRejectedBySupplier : Boolean;
  @title : 'Supplier RMA Number'
  SupplierRetMatlAuthzn : String(20);
  @title : 'Supplier RMA Requird'
  @description : 'Supplier RMA Number Required'
  SuplrRetMatlAuthznIsRequired : Boolean;
  @title : 'Replacem. Requested'
  @description : 'Replacement Material from Supplier Requested'
  ReplacementMaterialIsRequested : Boolean;
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message;
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;
  _PurchaseOrderItem : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type;
  _PurOrdItmRetProcNxtPlant : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_ProcNxtPlantsForPurOrdItmRets_Type;
};

@title : 'Return Purchase Order Item (for create)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItemReturn_Type_create {
  @title : 'Purchase Order'
  @description : 'Purchase Order Number'
  @mandatory : true
  PurchaseOrder : String(10);
  @title : 'Purchase Order Item'
  @description : 'Item Number of Purchase Order'
  @mandatory : true
  PurchaseOrderItem : String(5);
  @title : 'Document Item'
  @description : 'Concatenation of EBELN and EBELP'
  PurchaseOrderItemUniqueID : String(15);
  @title : 'Plant'
  Plant : String(4);
  @title : 'Follow-Up Activity'
  @description : 'Follow-Up Activity Code'
  ReturnsFollowUpActivity : String(4);
  @title : 'Rejection Indicator'
  ItemIsRejectedBySupplier : Boolean;
  @title : 'Supplier RMA Number'
  SupplierRetMatlAuthzn : String(20);
  @title : 'Supplier RMA Requird'
  @description : 'Supplier RMA Number Required'
  SuplrRetMatlAuthznIsRequired : Boolean;
  @title : 'Replacem. Requested'
  @description : 'Replacement Material from Supplier Requested'
  ReplacementMaterialIsRequested : Boolean;
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message_create;
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type_create;
  _PurchaseOrderItem : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type_create;
  _PurOrdItmRetProcNxtPlant : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_ProcNxtPlantsForPurOrdItmRets_Type_create;
};

@title : 'Return Purchase Order Item (for update)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItemReturn_Type_update {
  @title : 'Document Item'
  @description : 'Concatenation of EBELN and EBELP'
  PurchaseOrderItemUniqueID : String(15);
  @title : 'Plant'
  Plant : String(4);
  @title : 'Follow-Up Activity'
  @description : 'Follow-Up Activity Code'
  ReturnsFollowUpActivity : String(4);
  @title : 'Rejection Indicator'
  ItemIsRejectedBySupplier : Boolean;
  @title : 'Supplier RMA Number'
  SupplierRetMatlAuthzn : String(20);
  @title : 'Supplier RMA Requird'
  @description : 'Supplier RMA Number Required'
  SuplrRetMatlAuthznIsRequired : Boolean;
  @title : 'Replacem. Requested'
  @description : 'Replacement Material from Supplier Requested'
  ReplacementMaterialIsRequested : Boolean;
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message_update;
};

@title : 'Item Notes'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItemNote_Type {
  @title : 'Purchase Order'
  @description : 'Purchase Order Number'
  PurchaseOrder : String(10);
  @title : 'Purchase Order Item'
  @description : 'Item Number of Purchase Order'
  PurchaseOrderItem : String(5);
  @title : 'Text ID'
  TextObjectType : String(4);
  @title : 'Language Key'
  Language : String(2);
  @title : 'Long Text'
  PlainLongText : String;
  @title : 'Document Item'
  @description : 'Concatenation of EBELN and EBELP'
  PurchaseOrderItemUniqueID : String(15);
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;
  _PurchaseOrderItem : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type;
};

@title : 'Item Notes (for create)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItemNote_Type_create {
  @title : 'Purchase Order'
  @description : 'Purchase Order Number'
  @mandatory : true
  PurchaseOrder : String(10);
  @title : 'Purchase Order Item'
  @description : 'Item Number of Purchase Order'
  @mandatory : true
  PurchaseOrderItem : String(5);
  @title : 'Text ID'
  @mandatory : true
  TextObjectType : String(4);
  @title : 'Language Key'
  @mandatory : true
  Language : String(2);
  @title : 'Long Text'
  PlainLongText : String;
  @title : 'Document Item'
  @description : 'Concatenation of EBELN and EBELP'
  PurchaseOrderItemUniqueID : String(15);
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type_create;
  _PurchaseOrderItem : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type_create;
};

@title : 'Item Notes (for update)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItemNote_Type_update {
  @title : 'Long Text'
  PlainLongText : String;
  @title : 'Document Item'
  @description : 'Concatenation of EBELN and EBELP'
  PurchaseOrderItemUniqueID : String(15);
};

@title : 'Partner'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderPartner_Type {
  @title : 'Purchasing Document'
  @description : 'Purchasing Document Number'
  PurchaseOrder : String(10);
  @title : 'Partner Function'
  PartnerFunction : String(2);
  @title : 'Supplier Subrange'
  SupplierSubrange : String(6);
  @title : 'Plant'
  Plant : String(4);
  @title : 'Purch. Organization'
  @description : 'Purchasing Organization'
  PurchasingOrganization : String(4);
  @title : 'Partner counter'
  PartnerCounter : String(3);
  @title : 'Created By'
  @description : 'Name of Person Responsible for Creating the Object'
  CreatedByUser : String(12);
  @title : 'Created On'
  @description : 'Record Created On'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  CreationDate : Date;
  @title : 'Partner Type'
  @description : 'Type of partner number'
  PurchasingDocumentPartnerType : String(2);
  @title : 'Supplier'
  @description : 'Account Number of Supplier'
  Supplier : String(10);
  @title : 'Hierarchy Cat.'
  @description : 'Hierarchy Category: Supplier Hierarchy'
  SupplierHierarchyCategory : String(1);
  @title : 'Contact Person'
  @description : 'Number of Contact Person'
  SupplierContact : String(10);
  @title : 'Personnel Number'
  PersonWorkAgreement : String(8);
  @title : 'Personnel Number'
  EmploymentInternalID : String(8);
  @title : 'Default Partner'
  DefaultPartner : Boolean;
  _PurchaseOrderTP : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;
};

@title : 'Partner (for create)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderPartner_Type_create {
  @title : 'Purchasing Document'
  @description : 'Purchasing Document Number'
  @mandatory : true
  PurchaseOrder : String(10);
  @title : 'Partner Function'
  @mandatory : true
  PartnerFunction : String(2);
  @title : 'Supplier Subrange'
  SupplierSubrange : String(6);
  @title : 'Plant'
  Plant : String(4);
  @title : 'Purch. Organization'
  @description : 'Purchasing Organization'
  PurchasingOrganization : String(4);
  @title : 'Partner counter'
  PartnerCounter : String(3);
  @title : 'Created By'
  @description : 'Name of Person Responsible for Creating the Object'
  CreatedByUser : String(12);
  @title : 'Created On'
  @description : 'Record Created On'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  CreationDate : Date;
  @title : 'Partner Type'
  @description : 'Type of partner number'
  PurchasingDocumentPartnerType : String(2);
  @title : 'Supplier'
  @description : 'Account Number of Supplier'
  Supplier : String(10);
  @title : 'Hierarchy Cat.'
  @description : 'Hierarchy Category: Supplier Hierarchy'
  SupplierHierarchyCategory : String(1);
  @title : 'Contact Person'
  @description : 'Number of Contact Person'
  SupplierContact : String(10);
  @title : 'Personnel Number'
  PersonWorkAgreement : String(8);
  @title : 'Personnel Number'
  EmploymentInternalID : String(8);
  @title : 'Default Partner'
  DefaultPartner : Boolean;
  _PurchaseOrderTP : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type_create;
};

@title : 'Partner (for update)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderPartner_Type_update {
  @title : 'Supplier Subrange'
  SupplierSubrange : String(6);
  @title : 'Plant'
  Plant : String(4);
  @title : 'Purch. Organization'
  @description : 'Purchasing Organization'
  PurchasingOrganization : String(4);
  @title : 'Partner counter'
  PartnerCounter : String(3);
  @title : 'Created By'
  @description : 'Name of Person Responsible for Creating the Object'
  CreatedByUser : String(12);
  @title : 'Created On'
  @description : 'Record Created On'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  CreationDate : Date;
  @title : 'Partner Type'
  @description : 'Type of partner number'
  PurchasingDocumentPartnerType : String(2);
  @title : 'Supplier'
  @description : 'Account Number of Supplier'
  Supplier : String(10);
  @title : 'Hierarchy Cat.'
  @description : 'Hierarchy Category: Supplier Hierarchy'
  SupplierHierarchyCategory : String(1);
  @title : 'Contact Person'
  @description : 'Number of Contact Person'
  SupplierContact : String(10);
  @title : 'Personnel Number'
  PersonWorkAgreement : String(8);
  @title : 'Personnel Number'
  EmploymentInternalID : String(8);
  @title : 'Default Partner'
  DefaultPartner : Boolean;
};

@title : 'Invoicing Plan'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderInvoicingPlan_Type {
  @title : 'Purchase Order'
  @description : 'Purchase Order Number'
  PurchaseOrder : String(10);
  @title : 'Purchase Order Item'
  @description : 'Item Number of Purchase Order'
  PurchaseOrderItem : String(5);
  @title : 'Bill. Plan No.'
  @description : 'Billing/Invoicing Plan Number'
  InvoicingPlan : String(10);
  @title : 'Billing Plan Type'
  @description : 'Billing/Invoicing Plan Type'
  InvoicingPlanType : String(2);
  @title : 'Start Date'
  @description : 'Start Date of Billing/Invoicing Plan'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  InvoicingPlanStartDate : Date;
  @title : 'End Date'
  @description : 'End Date of Billing/Invoicing Plan'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  InvoicingPlanEndDate : Date;
  @title : 'Next Billing Date'
  @description : 'Rule for Origin of Next Billing/Invoice Date'
  InvoicingPlanNextInvcDateRule : String(2);
  @title : 'Purch. Organization'
  @description : 'Purchasing Organization'
  PurchasingOrganization : String(4);
  @title : 'Purchasing Group'
  PurchasingGroup : String(3);
  @title : 'Purchasing Doc. Type'
  @description : 'Purchasing Document Type'
  PurchaseOrderType : String(4);
  @title : 'Plant'
  Plant : String(4);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message;
  _POInvoicingPlanItem : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POInvoicingPlanItem_Type;
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;
  _PurchaseOrderItem : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type;
};

@title : 'Invoicing Plan (for create)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderInvoicingPlan_Type_create {
  @title : 'Purchase Order'
  @description : 'Purchase Order Number'
  @mandatory : true
  PurchaseOrder : String(10);
  @title : 'Purchase Order Item'
  @description : 'Item Number of Purchase Order'
  @mandatory : true
  PurchaseOrderItem : String(5);
  @title : 'Bill. Plan No.'
  @description : 'Billing/Invoicing Plan Number'
  @mandatory : true
  InvoicingPlan : String(10);
  @title : 'Billing Plan Type'
  @description : 'Billing/Invoicing Plan Type'
  InvoicingPlanType : String(2);
  @title : 'Start Date'
  @description : 'Start Date of Billing/Invoicing Plan'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  InvoicingPlanStartDate : Date;
  @title : 'End Date'
  @description : 'End Date of Billing/Invoicing Plan'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  InvoicingPlanEndDate : Date;
  @title : 'Next Billing Date'
  @description : 'Rule for Origin of Next Billing/Invoice Date'
  InvoicingPlanNextInvcDateRule : String(2);
  @title : 'Purch. Organization'
  @description : 'Purchasing Organization'
  PurchasingOrganization : String(4);
  @title : 'Purchasing Group'
  PurchasingGroup : String(3);
  @title : 'Purchasing Doc. Type'
  @description : 'Purchasing Document Type'
  PurchaseOrderType : String(4);
  @title : 'Plant'
  Plant : String(4);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message_create;
  _POInvoicingPlanItem : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POInvoicingPlanItem_Type_create;
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type_create;
  _PurchaseOrderItem : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type_create;
};

@title : 'Invoicing Plan (for update)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderInvoicingPlan_Type_update {
  @title : 'Billing Plan Type'
  @description : 'Billing/Invoicing Plan Type'
  InvoicingPlanType : String(2);
  @title : 'Start Date'
  @description : 'Start Date of Billing/Invoicing Plan'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  InvoicingPlanStartDate : Date;
  @title : 'End Date'
  @description : 'End Date of Billing/Invoicing Plan'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  InvoicingPlanEndDate : Date;
  @title : 'Next Billing Date'
  @description : 'Rule for Origin of Next Billing/Invoice Date'
  InvoicingPlanNextInvcDateRule : String(2);
  @title : 'Purch. Organization'
  @description : 'Purchasing Organization'
  PurchasingOrganization : String(4);
  @title : 'Purchasing Group'
  PurchasingGroup : String(3);
  @title : 'Purchasing Doc. Type'
  @description : 'Purchasing Document Type'
  PurchaseOrderType : String(4);
  @title : 'Plant'
  Plant : String(4);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message_update;
};

@title : 'Schedule Lines'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderScheduleLine_Type {
  @title : 'Purchasing Document'
  @description : 'Purchasing Document Number'
  PurchaseOrder : String(10);
  @title : 'Item'
  @description : 'Item Number of Purchasing Document'
  PurchaseOrderItem : String(5);
  @title : 'Schedule Line'
  @description : 'Delivery Schedule Line Counter'
  ScheduleLine : String(4);
  @title : 'Delivery Date'
  @description : 'Item Delivery Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  ScheduleLineDeliveryDate : Date;
  @title : 'Stat.-Rel. Del. Date'
  @description : 'Statistics-Relevant Delivery Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  SchedLineStscDeliveryDate : Date;
  @title : 'Start Date'
  @description : 'Start Date for Period of Performance'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  PerformancePeriodStartDate : Date;
  @title : 'End Date'
  @description : 'End Date for Period of Performance'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  PerformancePeriodEndDate : Date;
  @title : 'Time'
  @description : 'Delivery Date Time-Spot'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '15:51:04'
  ScheduleLineDeliveryTime : Time;
  @title : 'Batch'
  @description : 'Batch Number'
  Batch : String(10);
  @title : 'Supplier Batch'
  @description : 'Supplier Batch Number'
  BatchBySupplier : String(15);
  @title : 'Scheduled Quantity'
  ScheduleLineOrderQuantity : String;
  OpenPurchaseOrderQuantity : String;
  @title : 'Order Unit'
  @description : 'Purchase Order Unit of Measure'
  PurchaseOrderQuantityUnit : String(3);
  @title : 'Currency'
  @description : 'Currency Key'
  Currency : String(3);
  @title : 'Purchase Requisition'
  @description : 'Purchase Requisition Number'
  PurchaseRequisition : String(10);
  @title : 'Item of requisition'
  @description : 'Item number of purchase requisition'
  PurchaseRequisitionItem : String(5);
  @title : 'Deliv. date category'
  @description : 'Category of delivery date'
  DelivDateCategory : String(1);
  @title : 'Purchase Order Date'
  @description : 'Order date of schedule line'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  ScheduleLineOrderDate : Date;
  @title : 'Material Avail. Date'
  @description : 'Material Staging/Availability Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  ProductAvailabilityDate : Date;
  @title : 'Loading Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  LoadingDate : Date;
  @title : 'Loading Time'
  @description : 'Loading Time (Local Time Relating to a Shipping Point)'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '15:51:04'
  LoadingTime : Time;
  @title : 'Transptn Plang Date'
  @description : 'Transportation Planning Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  TransportationPlanningDate : Date;
  @title : 'Transp. Plan. Time'
  @description : 'Transp. Planning Time (Local, Relating to a Shipping Point)'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '15:51:04'
  TransportationPlanningTime : Time;
  @title : 'Goods Issue Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  GoodsIssueDate : Date;
  @title : 'Goods Issue Time'
  @description : 'Time of Goods Issue (Local, Relating to a Plant)'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '15:51:04'
  GoodsIssueTime : Time;
  @title : 'Route Schedule'
  RouteSchedule : String(10);
  @title : 'Matl Staging Time'
  @description : 'Material Staging Time (Local, Relating to a Plant)'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '15:51:04'
  ProductAvailabilityTime : Time;
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message;
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;
  _PurchaseOrderItem : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type;
  _SubcontractingComponent : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POSubcontractingComponent_Type;
};

@title : 'Schedule Lines (for create)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderScheduleLine_Type_create {
  @title : 'Purchasing Document'
  @description : 'Purchasing Document Number'
  @mandatory : true
  PurchaseOrder : String(10);
  @title : 'Item'
  @description : 'Item Number of Purchasing Document'
  @mandatory : true
  PurchaseOrderItem : String(5);
  @title : 'Schedule Line'
  @description : 'Delivery Schedule Line Counter'
  @mandatory : true
  ScheduleLine : String(4);
  @title : 'Delivery Date'
  @description : 'Item Delivery Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  ScheduleLineDeliveryDate : Date;
  @title : 'Stat.-Rel. Del. Date'
  @description : 'Statistics-Relevant Delivery Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  SchedLineStscDeliveryDate : Date;
  @title : 'Start Date'
  @description : 'Start Date for Period of Performance'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  PerformancePeriodStartDate : Date;
  @title : 'End Date'
  @description : 'End Date for Period of Performance'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  PerformancePeriodEndDate : Date;
  @title : 'Time'
  @description : 'Delivery Date Time-Spot'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '15:51:04'
  ScheduleLineDeliveryTime : Time;
  @title : 'Batch'
  @description : 'Batch Number'
  Batch : String(10);
  @title : 'Supplier Batch'
  @description : 'Supplier Batch Number'
  BatchBySupplier : String(15);
  @title : 'Scheduled Quantity'
  ScheduleLineOrderQuantity : String;
  OpenPurchaseOrderQuantity : String;
  @title : 'Currency'
  @description : 'Currency Key'
  Currency : String(3);
  @title : 'Purchase Requisition'
  @description : 'Purchase Requisition Number'
  PurchaseRequisition : String(10);
  @title : 'Item of requisition'
  @description : 'Item number of purchase requisition'
  PurchaseRequisitionItem : String(5);
  @title : 'Deliv. date category'
  @description : 'Category of delivery date'
  DelivDateCategory : String(1);
  @title : 'Purchase Order Date'
  @description : 'Order date of schedule line'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  ScheduleLineOrderDate : Date;
  @title : 'Material Avail. Date'
  @description : 'Material Staging/Availability Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  ProductAvailabilityDate : Date;
  @title : 'Loading Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  LoadingDate : Date;
  @title : 'Loading Time'
  @description : 'Loading Time (Local Time Relating to a Shipping Point)'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '15:51:04'
  LoadingTime : Time;
  @title : 'Transptn Plang Date'
  @description : 'Transportation Planning Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  TransportationPlanningDate : Date;
  @title : 'Transp. Plan. Time'
  @description : 'Transp. Planning Time (Local, Relating to a Shipping Point)'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '15:51:04'
  TransportationPlanningTime : Time;
  @title : 'Goods Issue Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  GoodsIssueDate : Date;
  @title : 'Goods Issue Time'
  @description : 'Time of Goods Issue (Local, Relating to a Plant)'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '15:51:04'
  GoodsIssueTime : Time;
  @title : 'Route Schedule'
  RouteSchedule : String(10);
  @title : 'Matl Staging Time'
  @description : 'Material Staging Time (Local, Relating to a Plant)'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '15:51:04'
  ProductAvailabilityTime : Time;
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message_create;
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type_create;
  _PurchaseOrderItem : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type_create;
  _SubcontractingComponent : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POSubcontractingComponent_Type_create;
};

@title : 'Schedule Lines (for update)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderScheduleLine_Type_update {
  @title : 'Delivery Date'
  @description : 'Item Delivery Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  ScheduleLineDeliveryDate : Date;
  @title : 'Stat.-Rel. Del. Date'
  @description : 'Statistics-Relevant Delivery Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  SchedLineStscDeliveryDate : Date;
  @title : 'Start Date'
  @description : 'Start Date for Period of Performance'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  PerformancePeriodStartDate : Date;
  @title : 'End Date'
  @description : 'End Date for Period of Performance'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  PerformancePeriodEndDate : Date;
  @title : 'Time'
  @description : 'Delivery Date Time-Spot'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '15:51:04'
  ScheduleLineDeliveryTime : Time;
  @title : 'Batch'
  @description : 'Batch Number'
  Batch : String(10);
  @title : 'Supplier Batch'
  @description : 'Supplier Batch Number'
  BatchBySupplier : String(15);
  @title : 'Scheduled Quantity'
  ScheduleLineOrderQuantity : String;
  OpenPurchaseOrderQuantity : String;
  @title : 'Currency'
  @description : 'Currency Key'
  Currency : String(3);
  @title : 'Purchase Requisition'
  @description : 'Purchase Requisition Number'
  PurchaseRequisition : String(10);
  @title : 'Item of requisition'
  @description : 'Item number of purchase requisition'
  PurchaseRequisitionItem : String(5);
  @title : 'Deliv. date category'
  @description : 'Category of delivery date'
  DelivDateCategory : String(1);
  @title : 'Purchase Order Date'
  @description : 'Order date of schedule line'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  ScheduleLineOrderDate : Date;
  @title : 'Material Avail. Date'
  @description : 'Material Staging/Availability Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  ProductAvailabilityDate : Date;
  @title : 'Loading Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  LoadingDate : Date;
  @title : 'Loading Time'
  @description : 'Loading Time (Local Time Relating to a Shipping Point)'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '15:51:04'
  LoadingTime : Time;
  @title : 'Transptn Plang Date'
  @description : 'Transportation Planning Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  TransportationPlanningDate : Date;
  @title : 'Transp. Plan. Time'
  @description : 'Transp. Planning Time (Local, Relating to a Shipping Point)'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '15:51:04'
  TransportationPlanningTime : Time;
  @title : 'Goods Issue Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  GoodsIssueDate : Date;
  @title : 'Goods Issue Time'
  @description : 'Time of Goods Issue (Local, Relating to a Plant)'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '15:51:04'
  GoodsIssueTime : Time;
  @title : 'Route Schedule'
  RouteSchedule : String(10);
  @title : 'Matl Staging Time'
  @description : 'Material Staging Time (Local, Relating to a Plant)'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '15:51:04'
  ProductAvailabilityTime : Time;
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message_update;
};

@title : 'Subcontracting Components'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POSubcontractingComponent_Type {
  @title : 'Purchasing Document'
  PurchaseOrder : String(10);
  @title : 'Purchasing Document Item'
  PurchaseOrderItem : String(5);
  @title : 'Schedule Line'
  @description : 'Delivery Schedule Line Counter'
  ScheduleLine : String(4);
  @title : 'Reservation Item'
  ReservationItem : String(4);
  @title : 'Reservation Record Type'
  RecordType : String(1);
  @title : 'Material'
  @description : 'Material Number'
  Material : String(40);
  @title : 'Mat. Provision Ind.'
  @description : 'Material Provision Indicator'
  IsMaterialProvision : Boolean;
  @title : 'Material Provision Type'
  MaterialProvisionType : String(1);
  @title : 'Numerator'
  @description : 'Numerator for Conversion to Base Units of Measure'
  MaterialQtyToBaseQtyNmrtr : String;
  @title : 'Denominator'
  @description : 'Denominator for conversion to base units of measure'
  MaterialQtyToBaseQtyDnmntr : String;
  @title : 'Revision Level'
  MaterialRevisionLevel : String(2);
  @title : 'Variable-Sized Item'
  @description : 'Variable-Sized Item Indicator'
  MaterialCompIsVariableSized : Boolean;
  @title : 'Phantom Item'
  @description : 'Phantom Item Indicator'
  MaterialComponentIsPhantomItem : Boolean;
  @title : 'Reservation'
  @description : 'Number of reservation/dependent requirements'
  Reservation : String(10);
  @title : 'Requirement Quantity'
  RequiredQuantity : String;
  @title : 'Requirement Date'
  @description : 'Material Component Requirement Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  RequirementDate : Date;
  @title : 'Requirement Time'
  @description : 'Material Component Requirement Time'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '15:51:04'
  RequirementTime : Time;
  @title : 'Final Issue'
  @description : 'Final Issue for Reservation'
  ReservationIsFinallyIssued : Boolean;
  @title : 'Base Unit of Measure'
  BaseUnit : String(3);
  @title : 'Quantity in Unit of Entry'
  QuantityInEntryUnit : String;
  @title : 'Unit of Entry'
  @description : 'Unit of entry'
  EntryUnit : String(3);
  @title : 'Number of Variable-Size Components'
  VariableSizeItemQuantity : String;
  @title : 'Variable-Size Item Unit'
  @description : 'Variable-Size Item Unit of Measure'
  VariableSizeItemUnit : String(3);
  @title : 'Variable-Size Component Unit'
  @description : 'Unit of Measure for Variable-Size Components'
  VariableSizeComponentUnit : String(3);
  @title : 'VSI Quantity'
  @description : 'Variable-Size Item Quantity per PC'
  VariableSizeComponentQuantity : String;
  @title : 'Size unit'
  @description : 'Unit of measure for sizes 1 to 3'
  UnitOfMeasureForSize1To3 : String(3);
  @title : 'Size 1'
  Size1 : String;
  @title : 'Size 2'
  Size2 : String;
  @title : 'Size 3'
  Size3 : String;
  @title : 'Plant'
  Plant : String(4);
  @title : 'Latest Requirement Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  LatestRequirementDate : Date;
  @title : 'Order level'
  OrderLevelValue : String(2);
  @title : 'Order path'
  OrderPathValue : String(2);
  @title : 'Bill Of Material Item Number'
  BillOfMaterialItemNumber : String(4);
  @title : 'Sort String'
  MatlCompFreeDefinedAttribute : String(10);
  @title : 'BOM Item Category'
  @description : 'Bill of Material Item Category'
  BOMItemCategory : String(1);
  @title : 'Bulk material'
  @description : 'Indicator: bulk material'
  IsBulkMaterialComponent : Boolean;
  @title : 'Account Assignment Category'
  AccountAssignmentCategory : String(1);
  @title : 'Special Stock Type'
  @description : 'Inventory Special Stock Type'
  InventorySpecialStockType : String(1);
  @title : 'Consumption Posting'
  ConsumptionPosting : String(1);
  @title : 'Special Stock Valuation Type'
  @description : 'Inventory Special Stock Valuation Type'
  InventorySpecialStockValnType : String(1);
  @title : 'Debit Credit Code'
  @description : 'Debit/Credit Code'
  DebitCreditCode : String(1);
  @title : 'Withdrawn Quantity'
  WithdrawnQuantity : String;
  @title : 'Quantity is fixed'
  QuantityIsFixed : Boolean;
  @title : 'Component Scrap (%)'
  @description : 'Component Scrap in Percent'
  ComponentScrapInPercent : String;
  @title : 'Operation Scrap in %'
  @description : 'Operation Scrap'
  OperationScrapInPercent : String;
  @title : 'Net Scrap Indicator'
  IsNetScrap : Boolean;
  @title : 'Lead-Time Offset'
  LeadTimeOffset : String;
  @title : 'Distribution Key'
  @description : 'MRP Distribution Key'
  QuantityDistributionKey : String(4);
  @title : 'VSI Formula'
  @description : 'Formula Key for Variable-Size Items'
  FormulaKey : String(2);
  @title : 'Storage Location'
  StorageLocation : String(4);
  @title : 'Production Supply Area'
  ProductionSupplyArea : String(10);
  @title : 'Batch'
  @description : 'Batch Number'
  Batch : String(10);
  @title : 'Item Text'
  @description : 'BOM Item Text (Line 1)'
  BOMItemDescription : String(40);
  @title : 'Item Text 2'
  @description : 'BOM Item Text (Line 2)'
  BOMItemText2 : String(40);
  @title : 'Change Number'
  ChangeNumber : String(12);
  @title : 'Requirement Segment'
  RequirementSegment : String(40);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message;
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;
  _PurchaseOrderItem : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type;
  _ScheduleLine : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderScheduleLine_Type;
};

@title : 'Subcontracting Components (for create)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POSubcontractingComponent_Type_create {
  @title : 'Purchasing Document'
  @mandatory : true
  PurchaseOrder : String(10);
  @title : 'Purchasing Document Item'
  @mandatory : true
  PurchaseOrderItem : String(5);
  @title : 'Schedule Line'
  @description : 'Delivery Schedule Line Counter'
  @mandatory : true
  ScheduleLine : String(4);
  @title : 'Reservation Item'
  @mandatory : true
  ReservationItem : String(4);
  @title : 'Reservation Record Type'
  @mandatory : true
  RecordType : String(1);
  @title : 'Material'
  @description : 'Material Number'
  Material : String(40);
  @title : 'Mat. Provision Ind.'
  @description : 'Material Provision Indicator'
  IsMaterialProvision : Boolean;
  @title : 'Material Provision Type'
  MaterialProvisionType : String(1);
  @title : 'Numerator'
  @description : 'Numerator for Conversion to Base Units of Measure'
  MaterialQtyToBaseQtyNmrtr : String;
  @title : 'Denominator'
  @description : 'Denominator for conversion to base units of measure'
  MaterialQtyToBaseQtyDnmntr : String;
  @title : 'Revision Level'
  MaterialRevisionLevel : String(2);
  @title : 'Variable-Sized Item'
  @description : 'Variable-Sized Item Indicator'
  MaterialCompIsVariableSized : Boolean;
  @title : 'Phantom Item'
  @description : 'Phantom Item Indicator'
  MaterialComponentIsPhantomItem : Boolean;
  @title : 'Reservation'
  @description : 'Number of reservation/dependent requirements'
  Reservation : String(10);
  @title : 'Requirement Date'
  @description : 'Material Component Requirement Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  RequirementDate : Date;
  @title : 'Requirement Time'
  @description : 'Material Component Requirement Time'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '15:51:04'
  RequirementTime : Time;
  @title : 'Final Issue'
  @description : 'Final Issue for Reservation'
  ReservationIsFinallyIssued : Boolean;
  @title : 'Base Unit of Measure'
  BaseUnit : String(3);
  @title : 'Quantity in Unit of Entry'
  QuantityInEntryUnit : String;
  @title : 'Unit of Entry'
  @description : 'Unit of entry'
  EntryUnit : String(3);
  @title : 'Number of Variable-Size Components'
  VariableSizeItemQuantity : String;
  @title : 'Variable-Size Item Unit'
  @description : 'Variable-Size Item Unit of Measure'
  VariableSizeItemUnit : String(3);
  @title : 'Variable-Size Component Unit'
  @description : 'Unit of Measure for Variable-Size Components'
  VariableSizeComponentUnit : String(3);
  @title : 'VSI Quantity'
  @description : 'Variable-Size Item Quantity per PC'
  VariableSizeComponentQuantity : String;
  @title : 'Size unit'
  @description : 'Unit of measure for sizes 1 to 3'
  UnitOfMeasureForSize1To3 : String(3);
  @title : 'Size 1'
  Size1 : String;
  @title : 'Size 2'
  Size2 : String;
  @title : 'Size 3'
  Size3 : String;
  @title : 'Plant'
  Plant : String(4);
  @title : 'Latest Requirement Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  LatestRequirementDate : Date;
  @title : 'Order level'
  OrderLevelValue : String(2);
  @title : 'Order path'
  OrderPathValue : String(2);
  @title : 'Bill Of Material Item Number'
  BillOfMaterialItemNumber : String(4);
  @title : 'Sort String'
  MatlCompFreeDefinedAttribute : String(10);
  @title : 'BOM Item Category'
  @description : 'Bill of Material Item Category'
  BOMItemCategory : String(1);
  @title : 'Bulk material'
  @description : 'Indicator: bulk material'
  IsBulkMaterialComponent : Boolean;
  @title : 'Account Assignment Category'
  AccountAssignmentCategory : String(1);
  @title : 'Special Stock Type'
  @description : 'Inventory Special Stock Type'
  InventorySpecialStockType : String(1);
  @title : 'Consumption Posting'
  ConsumptionPosting : String(1);
  @title : 'Special Stock Valuation Type'
  @description : 'Inventory Special Stock Valuation Type'
  InventorySpecialStockValnType : String(1);
  @title : 'Debit Credit Code'
  @description : 'Debit/Credit Code'
  DebitCreditCode : String(1);
  @title : 'Quantity is fixed'
  QuantityIsFixed : Boolean;
  @title : 'Component Scrap (%)'
  @description : 'Component Scrap in Percent'
  ComponentScrapInPercent : String;
  @title : 'Operation Scrap in %'
  @description : 'Operation Scrap'
  OperationScrapInPercent : String;
  @title : 'Net Scrap Indicator'
  IsNetScrap : Boolean;
  @title : 'Lead-Time Offset'
  LeadTimeOffset : String;
  @title : 'Distribution Key'
  @description : 'MRP Distribution Key'
  QuantityDistributionKey : String(4);
  @title : 'VSI Formula'
  @description : 'Formula Key for Variable-Size Items'
  FormulaKey : String(2);
  @title : 'Storage Location'
  StorageLocation : String(4);
  @title : 'Production Supply Area'
  ProductionSupplyArea : String(10);
  @title : 'Item Text 2'
  @description : 'BOM Item Text (Line 2)'
  BOMItemText2 : String(40);
  @title : 'Change Number'
  ChangeNumber : String(12);
  @title : 'Requirement Segment'
  RequirementSegment : String(40);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message_create;
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type_create;
  _PurchaseOrderItem : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type_create;
  _ScheduleLine : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderScheduleLine_Type_create;
};

@title : 'Subcontracting Components (for update)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POSubcontractingComponent_Type_update {
  @title : 'Material'
  @description : 'Material Number'
  Material : String(40);
  @title : 'Mat. Provision Ind.'
  @description : 'Material Provision Indicator'
  IsMaterialProvision : Boolean;
  @title : 'Material Provision Type'
  MaterialProvisionType : String(1);
  @title : 'Numerator'
  @description : 'Numerator for Conversion to Base Units of Measure'
  MaterialQtyToBaseQtyNmrtr : String;
  @title : 'Denominator'
  @description : 'Denominator for conversion to base units of measure'
  MaterialQtyToBaseQtyDnmntr : String;
  @title : 'Revision Level'
  MaterialRevisionLevel : String(2);
  @title : 'Variable-Sized Item'
  @description : 'Variable-Sized Item Indicator'
  MaterialCompIsVariableSized : Boolean;
  @title : 'Phantom Item'
  @description : 'Phantom Item Indicator'
  MaterialComponentIsPhantomItem : Boolean;
  @title : 'Reservation'
  @description : 'Number of reservation/dependent requirements'
  Reservation : String(10);
  @title : 'Requirement Date'
  @description : 'Material Component Requirement Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  RequirementDate : Date;
  @title : 'Requirement Time'
  @description : 'Material Component Requirement Time'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '15:51:04'
  RequirementTime : Time;
  @title : 'Final Issue'
  @description : 'Final Issue for Reservation'
  ReservationIsFinallyIssued : Boolean;
  @title : 'Quantity in Unit of Entry'
  QuantityInEntryUnit : String;
  @title : 'Unit of Entry'
  @description : 'Unit of entry'
  EntryUnit : String(3);
  @title : 'Number of Variable-Size Components'
  VariableSizeItemQuantity : String;
  @title : 'Variable-Size Item Unit'
  @description : 'Variable-Size Item Unit of Measure'
  VariableSizeItemUnit : String(3);
  @title : 'Variable-Size Component Unit'
  @description : 'Unit of Measure for Variable-Size Components'
  VariableSizeComponentUnit : String(3);
  @title : 'VSI Quantity'
  @description : 'Variable-Size Item Quantity per PC'
  VariableSizeComponentQuantity : String;
  @title : 'Size unit'
  @description : 'Unit of measure for sizes 1 to 3'
  UnitOfMeasureForSize1To3 : String(3);
  @title : 'Size 1'
  Size1 : String;
  @title : 'Size 2'
  Size2 : String;
  @title : 'Size 3'
  Size3 : String;
  @title : 'Plant'
  Plant : String(4);
  @title : 'Latest Requirement Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  LatestRequirementDate : Date;
  @title : 'Order level'
  OrderLevelValue : String(2);
  @title : 'Order path'
  OrderPathValue : String(2);
  @title : 'Bill Of Material Item Number'
  BillOfMaterialItemNumber : String(4);
  @title : 'Sort String'
  MatlCompFreeDefinedAttribute : String(10);
  @title : 'BOM Item Category'
  @description : 'Bill of Material Item Category'
  BOMItemCategory : String(1);
  @title : 'Bulk material'
  @description : 'Indicator: bulk material'
  IsBulkMaterialComponent : Boolean;
  @title : 'Account Assignment Category'
  AccountAssignmentCategory : String(1);
  @title : 'Special Stock Type'
  @description : 'Inventory Special Stock Type'
  InventorySpecialStockType : String(1);
  @title : 'Consumption Posting'
  ConsumptionPosting : String(1);
  @title : 'Special Stock Valuation Type'
  @description : 'Inventory Special Stock Valuation Type'
  InventorySpecialStockValnType : String(1);
  @title : 'Debit Credit Code'
  @description : 'Debit/Credit Code'
  DebitCreditCode : String(1);
  @title : 'Quantity is fixed'
  QuantityIsFixed : Boolean;
  @title : 'Component Scrap (%)'
  @description : 'Component Scrap in Percent'
  ComponentScrapInPercent : String;
  @title : 'Operation Scrap in %'
  @description : 'Operation Scrap'
  OperationScrapInPercent : String;
  @title : 'Net Scrap Indicator'
  IsNetScrap : Boolean;
  @title : 'Lead-Time Offset'
  LeadTimeOffset : String;
  @title : 'Distribution Key'
  @description : 'MRP Distribution Key'
  QuantityDistributionKey : String(4);
  @title : 'VSI Formula'
  @description : 'Formula Key for Variable-Size Items'
  FormulaKey : String(2);
  @title : 'Storage Location'
  StorageLocation : String(4);
  @title : 'Production Supply Area'
  ProductionSupplyArea : String(10);
  @title : 'Item Text 2'
  @description : 'BOM Item Text (Line 2)'
  BOMItemText2 : String(40);
  @title : 'Change Number'
  ChangeNumber : String(12);
  @title : 'Requirement Segment'
  RequirementSegment : String(40);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message_update;
};

@title : 'Pricing Element'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurOrderItemPricingElement_Type {
  @title : 'Purchasing Document'
  @description : 'Purchasing Document Number'
  PurchaseOrder : String(10);
  @title : 'Item'
  @description : 'Item Number of Purchasing Document'
  PurchaseOrderItem : String(5);
  @title : 'Doc. Condition No.'
  @description : 'Number of the Document Condition'
  PricingDocument : String(10);
  @title : 'Item'
  @description : 'Condition item number'
  PricingDocumentItem : String(6);
  @title : 'Step Number'
  PricingProcedureStep : String(3);
  @title : 'Counter'
  @description : 'Condition Counter'
  PricingProcedureCounter : String(3);
  @title : 'Application'
  ConditionApplication : String(2);
  @title : 'Condition Type'
  ConditionType : String(4);
  @title : 'Cndn Pricing Date'
  @description : 'Condition Pricing Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  PriceConditionDeterminationDte : Date;
  @title : 'Calculation Type'
  @description : 'Calculation Type for Condition'
  ConditionCalculationType : String(3);
  @title : 'Cndn Bs Amt'
  @description : 'Amount of the Condition Basis'
  ConditionBaseAmount : String;
  @title : 'Condition Basis'
  ConditionBaseValue : String;
  @title : 'Condition Amount'
  ConditionRateAmount : String;
  @title : 'Ratio'
  @description : 'Condition Ratio (in Percent or Per Mille)'
  ConditionRateRatio : String;
  @title : 'Internal UoM'
  @description : 'Unit of Measurement'
  ConditionRateRatioUnit : String(3);
  @title : 'Currency'
  @description : 'Currency Key'
  ConditionCurrency : String(3);
  @title : 'Exchange Rate'
  @description : 'Exchange Rate for Price Determination'
  PriceDetnExchangeRate : String;
  @title : 'Pricing Unit'
  @description : 'Condition Pricing Unit'
  ConditionQuantity : String;
  @title : 'Condition Unit'
  @description : 'Condition Unit in the Document'
  ConditionQuantityUnit : String(3);
  @title : 'Numerator'
  @description : 'Numerator for Converting to Base UoM'
  ConditionToBaseQtyNmrtr : String;
  @title : 'Denominator'
  @description : 'Denominator for Converting to Base UoM'
  ConditionToBaseQtyDnmntr : String;
  @title : 'Condition Category'
  @description : 'Condition Category (Examples: Tax, Freight, Price, Cost)'
  ConditionCategory : String(1);
  @title : 'Statistical'
  @description : 'Condition is used for statistics'
  ConditionIsForStatistics : Boolean;
  @title : 'Scale Type'
  PricingScaleType : String(1);
  @title : 'Accruals'
  @description : 'Condition is Relevant for Accrual  (e.g. Freight)'
  IsRelevantForAccrual : Boolean;
  @title : 'Invoice List Cond.'
  @description : 'Condition for Invoice List'
  CndnIsRelevantForInvoiceList : Boolean;
  @title : 'Condition Origin'
  @description : 'Origin of the Condition'
  ConditionOrigin : String(1);
  @title : 'Group Condition'
  IsGroupCondition : Boolean;
  @title : 'Access'
  @description : 'Access sequence - Access number'
  AccessNumberOfAccessSequence : String(3);
  @title : 'Condition Record No.'
  @description : 'Number of Condition Record'
  ConditionRecord : String(10);
  @title : 'Sequent.No. of Cond.'
  @description : 'Sequential Number of the Condition'
  ConditionSequentialNumber : String(3);
  @title : 'Account Key'
  AccountKeyForGLAccount : String(3);
  @title : 'G/L Account'
  @description : 'G/L Account Number'
  GLAccount : String(10);
  @title : 'Tax Code'
  @description : 'Tax on sales/purchases code'
  TaxCode : String(2);
  @title : 'AcctKey Accruals'
  @description : 'Account Key - Accruals / Provisions'
  AcctKeyForAccrualsGLAccount : String(3);
  @title : 'Accruals Account'
  @description : 'Number of Accruals Account'
  AccrualsGLAccount : String(10);
  @title : 'W/Tax Code'
  @description : 'Withholding Tax Code'
  WithholdingTaxCode : String(2);
  @title : 'Supplier'
  @description : 'Account Number of Supplier'
  FreightSupplier : String(10);
  @title : 'Cond.Rounding Diff.'
  @description : 'Rounding-Off Difference of the Condition'
  CndnRoundingOffDiffAmount : String;
  @title : 'Condition Value'
  ConditionAmount : String;
  @title : 'Document Currency'
  @description : 'SD Document Currency'
  TransactionCurrency : String(3);
  @title : 'Condition Control'
  ConditionControl : String(1);
  @title : 'Inactive Condition'
  @description : 'Condition is Inactive'
  ConditionInactiveReason : String(1);
  @title : 'Condition Class'
  ConditionClass : String(1);
  @title : 'Counter'
  @description : 'Condition Counter (Header)'
  PrcgProcedureCounterForHeader : String(3);
  @title : 'Condition Factor'
  @description : 'Factor for Condition Base Value'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : 3.14
  FactorForConditionBasisValue : String;
  @title : 'Structure Condition'
  StructureCondition : String(1);
  @title : 'Condition Factor'
  @description : 'Factor for Condition Basis (Period)'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : 3.14
  PeriodFactorForCndnBasisValue : String;
  @title : 'Scale Basis'
  @description : 'Scale Basis Indicator'
  PricingScaleBasis : String(3);
  @title : 'Scale Base Val.'
  @description : 'Scale Base Value'
  ConditionScaleBasisValue : String;
  @title : 'Scale Unit of Meas.'
  @description : 'Condition Scale Unit of Measure'
  ConditionScaleBasisUnit : String(3);
  @title : 'Scale Currency'
  ConditionScaleBasisCurrency : String(3);
  @title : 'Condition Currency'
  @description : 'Condition Currency (for Cumulation Fields)'
  ConditionAlternativeCurrency : String(3);
  @title : 'Condition Value'
  ConditionAmountInLocalCrcy : String;
  @title : 'Intercomp.Billing'
  @description : 'Condition for Intercompany Billing'
  CndnIsRelevantForIntcoBilling : Boolean;
  @title : 'Changed Manually'
  @description : 'Condition Changed Manually'
  ConditionIsManuallyChanged : Boolean;
  @title : 'Price Source'
  BillingPriceSource : String(1);
  @title : 'Jurisdiction level'
  @description : 'Tax jurisdiction code level'
  TaxJurisdictionLevel : String(1);
  @title : 'BitEncryptFlags'
  @description : 'Bit encrypted flags in Pricing'
  ConditionByteSequence : String(3);
  @title : 'Condition Update'
  CndnIsRelevantForLimitValue : Boolean;
  @title : 'Maximum Basis Value'
  @description : 'Indicator for Maximum Condition Basis Value'
  ConditionBasisLimitExceeded : String(1);
  @title : 'Maximum Amount'
  @description : 'Indicator for Maximum Condition Amount'
  ConditionAmountLimitExceeded : String(1);
  @title : 'Condition Basis'
  CumulatedConditionBasisValue : String;
  @title : 'Customer'
  @description : 'Customer number (rebate recipient)'
  CustomerRebateRecipient : String(10);
  @title : 'UsedforVariantConfig'
  @description : 'Condition Used for Variant Configuration'
  ConditionIsForConfiguration : Boolean;
  @title : 'Variant Key'
  @description : 'Variant Condition Key'
  VariantCondition : String(26);
  @title : 'Rel. for Acct Assigt'
  @description : 'Relevance for Account Assignment'
  ConditionAcctAssgmtRelevance : String(1);
  @title : 'Matrix Maintenance'
  @description : 'Indicator: Matrix Maintenance'
  ConditionMatrixMaintRelevance : String(1);
  @title : 'Form. ID in Document'
  @description : 'Identifier of CPF Formula in Document'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '01234567-89ab-cdef-0123-456789abcdef'
  ConfigblParametersAndFormulas : UUID;
  @title : 'Adjusted Qty.'
  @description : 'Adjusted Quantity'
  ConditionAdjustedQuantity : String;
  @title : 'Description'
  ConditionTypeName : String(30);
  @title : 'Condition Unit'
  @description : 'Condition Unit (Currency, Sales Unit, or %)'
  ConditionBaseValueIntlUnit : String(5);
  @title : 'Condition Unit'
  @description : 'Condition Unit (Currency, Sales Unit, or %)'
  ConditionBaseValueUnit : String(5);
  @title : 'Condition Unit'
  @description : 'Condition Unit (Currency, Sales Unit, or %)'
  ConditionRateValueIntlUnit : String(5);
  @title : 'Condition Unit'
  @description : 'Condition Unit (Currency, Sales Unit, or %)'
  ConditionRateValueUnit : String(5);
  @title : 'Tax Code Description'
  TaxCodeName : String(50);
  ConditionIsDeletable : Boolean;
  @title : 'Procedure'
  @description : 'Procedure (Pricing, Output Control, Acct. Det., Costing,...)'
  PricingProcedure : String(6);
  SuperordinateDocument : String(32);
  SuperordinateDocumentItem : String(70);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message;
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;
  _PurchaseOrderItem : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type;
};

@title : 'Pricing Element (for create)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurOrderItemPricingElement_Type_create {
  @title : 'Purchasing Document'
  @description : 'Purchasing Document Number'
  @mandatory : true
  PurchaseOrder : String(10);
  @title : 'Item'
  @description : 'Item Number of Purchasing Document'
  @mandatory : true
  PurchaseOrderItem : String(5);
  @title : 'Doc. Condition No.'
  @description : 'Number of the Document Condition'
  @mandatory : true
  PricingDocument : String(10);
  @title : 'Item'
  @description : 'Condition item number'
  @mandatory : true
  PricingDocumentItem : String(6);
  @title : 'Step Number'
  @mandatory : true
  PricingProcedureStep : String(3);
  @title : 'Counter'
  @description : 'Condition Counter'
  @mandatory : true
  PricingProcedureCounter : String(3);
  @title : 'Condition Type'
  ConditionType : String(4);
  @title : 'Cndn Bs Amt'
  @description : 'Amount of the Condition Basis'
  ConditionBaseAmount : String;
  @title : 'Condition Amount'
  ConditionRateAmount : String;
  @title : 'Ratio'
  @description : 'Condition Ratio (in Percent or Per Mille)'
  ConditionRateRatio : String;
  @title : 'Internal UoM'
  @description : 'Unit of Measurement'
  ConditionRateRatioUnit : String(3);
  @title : 'Currency'
  @description : 'Currency Key'
  ConditionCurrency : String(3);
  @title : 'Pricing Unit'
  @description : 'Condition Pricing Unit'
  ConditionQuantity : String;
  @title : 'Condition Unit'
  @description : 'Condition Unit in the Document'
  ConditionQuantityUnit : String(3);
  @title : 'Numerator'
  @description : 'Numerator for Converting to Base UoM'
  ConditionToBaseQtyNmrtr : String;
  @title : 'Denominator'
  @description : 'Denominator for Converting to Base UoM'
  ConditionToBaseQtyDnmntr : String;
  @title : 'Account Key'
  AccountKeyForGLAccount : String(3);
  @title : 'G/L Account'
  @description : 'G/L Account Number'
  GLAccount : String(10);
  @title : 'Tax Code'
  @description : 'Tax on sales/purchases code'
  TaxCode : String(2);
  @title : 'AcctKey Accruals'
  @description : 'Account Key - Accruals / Provisions'
  AcctKeyForAccrualsGLAccount : String(3);
  @title : 'Accruals Account'
  @description : 'Number of Accruals Account'
  AccrualsGLAccount : String(10);
  @title : 'W/Tax Code'
  @description : 'Withholding Tax Code'
  WithholdingTaxCode : String(2);
  @title : 'Supplier'
  @description : 'Account Number of Supplier'
  FreightSupplier : String(10);
  @title : 'Cond.Rounding Diff.'
  @description : 'Rounding-Off Difference of the Condition'
  CndnRoundingOffDiffAmount : String;
  @title : 'Document Currency'
  @description : 'SD Document Currency'
  TransactionCurrency : String(3);
  @title : 'Counter'
  @description : 'Condition Counter (Header)'
  PrcgProcedureCounterForHeader : String(3);
  @title : 'Structure Condition'
  StructureCondition : String(1);
  @title : 'Condition Factor'
  @description : 'Factor for Condition Basis (Period)'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : 3.14
  PeriodFactorForCndnBasisValue : String;
  @title : 'Condition Currency'
  @description : 'Condition Currency (for Cumulation Fields)'
  ConditionAlternativeCurrency : String(3);
  @title : 'Condition Value'
  ConditionAmountInLocalCrcy : String;
  @title : 'Price Source'
  BillingPriceSource : String(1);
  @title : 'Jurisdiction level'
  @description : 'Tax jurisdiction code level'
  TaxJurisdictionLevel : String(1);
  @title : 'BitEncryptFlags'
  @description : 'Bit encrypted flags in Pricing'
  ConditionByteSequence : String(3);
  @title : 'Maximum Basis Value'
  @description : 'Indicator for Maximum Condition Basis Value'
  ConditionBasisLimitExceeded : String(1);
  @title : 'Maximum Amount'
  @description : 'Indicator for Maximum Condition Amount'
  ConditionAmountLimitExceeded : String(1);
  @title : 'Condition Basis'
  CumulatedConditionBasisValue : String;
  @title : 'Customer'
  @description : 'Customer number (rebate recipient)'
  CustomerRebateRecipient : String(10);
  @title : 'Variant Key'
  @description : 'Variant Condition Key'
  VariantCondition : String(26);
  @title : 'Rel. for Acct Assigt'
  @description : 'Relevance for Account Assignment'
  ConditionAcctAssgmtRelevance : String(1);
  @title : 'Matrix Maintenance'
  @description : 'Indicator: Matrix Maintenance'
  ConditionMatrixMaintRelevance : String(1);
  @title : 'Form. ID in Document'
  @description : 'Identifier of CPF Formula in Document'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '01234567-89ab-cdef-0123-456789abcdef'
  ConfigblParametersAndFormulas : UUID;
  @title : 'Adjusted Qty.'
  @description : 'Adjusted Quantity'
  ConditionAdjustedQuantity : String;
  @title : 'Description'
  ConditionTypeName : String(30);
  @title : 'Condition Unit'
  @description : 'Condition Unit (Currency, Sales Unit, or %)'
  ConditionBaseValueIntlUnit : String(5);
  @title : 'Condition Unit'
  @description : 'Condition Unit (Currency, Sales Unit, or %)'
  ConditionBaseValueUnit : String(5);
  @title : 'Condition Unit'
  @description : 'Condition Unit (Currency, Sales Unit, or %)'
  ConditionRateValueIntlUnit : String(5);
  @title : 'Condition Unit'
  @description : 'Condition Unit (Currency, Sales Unit, or %)'
  ConditionRateValueUnit : String(5);
  @title : 'Tax Code Description'
  TaxCodeName : String(50);
  ConditionIsDeletable : Boolean;
  @title : 'Procedure'
  @description : 'Procedure (Pricing, Output Control, Acct. Det., Costing,...)'
  PricingProcedure : String(6);
  SuperordinateDocument : String(32);
  SuperordinateDocumentItem : String(70);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message_create;
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type_create;
  _PurchaseOrderItem : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type_create;
};

@title : 'Pricing Element (for update)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurOrderItemPricingElement_Type_update {
  @title : 'Condition Type'
  ConditionType : String(4);
  @title : 'Cndn Bs Amt'
  @description : 'Amount of the Condition Basis'
  ConditionBaseAmount : String;
  @title : 'Condition Amount'
  ConditionRateAmount : String;
  @title : 'Ratio'
  @description : 'Condition Ratio (in Percent or Per Mille)'
  ConditionRateRatio : String;
  @title : 'Internal UoM'
  @description : 'Unit of Measurement'
  ConditionRateRatioUnit : String(3);
  @title : 'Currency'
  @description : 'Currency Key'
  ConditionCurrency : String(3);
  @title : 'Pricing Unit'
  @description : 'Condition Pricing Unit'
  ConditionQuantity : String;
  @title : 'Condition Unit'
  @description : 'Condition Unit in the Document'
  ConditionQuantityUnit : String(3);
  @title : 'Numerator'
  @description : 'Numerator for Converting to Base UoM'
  ConditionToBaseQtyNmrtr : String;
  @title : 'Denominator'
  @description : 'Denominator for Converting to Base UoM'
  ConditionToBaseQtyDnmntr : String;
  @title : 'Account Key'
  AccountKeyForGLAccount : String(3);
  @title : 'G/L Account'
  @description : 'G/L Account Number'
  GLAccount : String(10);
  @title : 'Tax Code'
  @description : 'Tax on sales/purchases code'
  TaxCode : String(2);
  @title : 'AcctKey Accruals'
  @description : 'Account Key - Accruals / Provisions'
  AcctKeyForAccrualsGLAccount : String(3);
  @title : 'Accruals Account'
  @description : 'Number of Accruals Account'
  AccrualsGLAccount : String(10);
  @title : 'W/Tax Code'
  @description : 'Withholding Tax Code'
  WithholdingTaxCode : String(2);
  @title : 'Supplier'
  @description : 'Account Number of Supplier'
  FreightSupplier : String(10);
  @title : 'Cond.Rounding Diff.'
  @description : 'Rounding-Off Difference of the Condition'
  CndnRoundingOffDiffAmount : String;
  @title : 'Document Currency'
  @description : 'SD Document Currency'
  TransactionCurrency : String(3);
  @title : 'Counter'
  @description : 'Condition Counter (Header)'
  PrcgProcedureCounterForHeader : String(3);
  @title : 'Structure Condition'
  StructureCondition : String(1);
  @title : 'Condition Factor'
  @description : 'Factor for Condition Basis (Period)'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : 3.14
  PeriodFactorForCndnBasisValue : String;
  @title : 'Condition Currency'
  @description : 'Condition Currency (for Cumulation Fields)'
  ConditionAlternativeCurrency : String(3);
  @title : 'Condition Value'
  ConditionAmountInLocalCrcy : String;
  @title : 'Price Source'
  BillingPriceSource : String(1);
  @title : 'Jurisdiction level'
  @description : 'Tax jurisdiction code level'
  TaxJurisdictionLevel : String(1);
  @title : 'BitEncryptFlags'
  @description : 'Bit encrypted flags in Pricing'
  ConditionByteSequence : String(3);
  @title : 'Maximum Basis Value'
  @description : 'Indicator for Maximum Condition Basis Value'
  ConditionBasisLimitExceeded : String(1);
  @title : 'Maximum Amount'
  @description : 'Indicator for Maximum Condition Amount'
  ConditionAmountLimitExceeded : String(1);
  @title : 'Condition Basis'
  CumulatedConditionBasisValue : String;
  @title : 'Customer'
  @description : 'Customer number (rebate recipient)'
  CustomerRebateRecipient : String(10);
  @title : 'Variant Key'
  @description : 'Variant Condition Key'
  VariantCondition : String(26);
  @title : 'Rel. for Acct Assigt'
  @description : 'Relevance for Account Assignment'
  ConditionAcctAssgmtRelevance : String(1);
  @title : 'Matrix Maintenance'
  @description : 'Indicator: Matrix Maintenance'
  ConditionMatrixMaintRelevance : String(1);
  @title : 'Form. ID in Document'
  @description : 'Identifier of CPF Formula in Document'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '01234567-89ab-cdef-0123-456789abcdef'
  ConfigblParametersAndFormulas : UUID;
  @title : 'Adjusted Qty.'
  @description : 'Adjusted Quantity'
  ConditionAdjustedQuantity : String;
  @title : 'Description'
  ConditionTypeName : String(30);
  @title : 'Condition Unit'
  @description : 'Condition Unit (Currency, Sales Unit, or %)'
  ConditionBaseValueIntlUnit : String(5);
  @title : 'Condition Unit'
  @description : 'Condition Unit (Currency, Sales Unit, or %)'
  ConditionBaseValueUnit : String(5);
  @title : 'Condition Unit'
  @description : 'Condition Unit (Currency, Sales Unit, or %)'
  ConditionRateValueIntlUnit : String(5);
  @title : 'Condition Unit'
  @description : 'Condition Unit (Currency, Sales Unit, or %)'
  ConditionRateValueUnit : String(5);
  @title : 'Tax Code Description'
  TaxCodeName : String(50);
  ConditionIsDeletable : Boolean;
  @title : 'Procedure'
  @description : 'Procedure (Pricing, Output Control, Acct. Det., Costing,...)'
  PricingProcedure : String(6);
  SuperordinateDocument : String(32);
  SuperordinateDocumentItem : String(70);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message_update;
};

@title : 'Header Notes'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderNote_Type {
  @title : 'Purchase Order'
  @description : 'Purchase Order Number'
  PurchaseOrder : String(10);
  @title : 'Text ID'
  TextObjectType : String(4);
  @title : 'Language Key'
  Language : String(2);
  @title : 'Long Text'
  PlainLongText : String;
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;
};

@title : 'Header Notes (for create)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderNote_Type_create {
  @title : 'Purchase Order'
  @description : 'Purchase Order Number'
  @mandatory : true
  PurchaseOrder : String(10);
  @title : 'Text ID'
  @mandatory : true
  TextObjectType : String(4);
  @title : 'Language Key'
  @mandatory : true
  Language : String(2);
  @title : 'Long Text'
  PlainLongText : String;
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type_create;
};

@title : 'Header Notes (for update)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderNote_Type_update {
  @title : 'Long Text'
  PlainLongText : String;
};

@title : 'Account Assignment'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderAccountAssignment_Type {
  @title : 'Purchasing Document'
  @description : 'Purchasing Document Number'
  PurchaseOrder : String(10);
  @title : 'Item'
  @description : 'Item Number of Purchasing Document'
  PurchaseOrderItem : String(5);
  @title : 'Account Assgmt No.'
  @description : 'Sequential Number of Account Assignment'
  AccountAssignmentNumber : String(2);
  @title : 'Cost Center'
  CostCenter : String(10);
  @title : 'Asset'
  @description : 'Main Asset Number'
  MasterFixedAsset : String(12);
  @title : 'Network'
  @description : 'Network Number for Account Assignment'
  ProjectNetwork : String(12);
  @title : 'Oper./Act.'
  @description : 'Operation/Activity Number'
  NetworkActivity : String(4);
  @title : 'Order Unit'
  @description : 'Purchase Order Unit of Measure'
  OrderQuantityUnit : String(3);
  @title : 'Quantity'
  Quantity : String;
  @title : 'Distribution (%)'
  @description : 'Distribution percentage in the case of multiple acct assgt'
  MultipleAcctAssgmtDistrPercent : String;
  @title : 'Currency'
  @description : 'Currency Key'
  DocumentCurrency : String(3);
  @title : 'Net Order Value'
  @description : 'Net Order Value in PO Currency'
  PurgDocNetAmount : String;
  @title : 'Deletion Indicator'
  @description : 'Deletion Indicator: Purchasing Document Account Assignment'
  IsDeleted : Boolean;
  @title : 'G/L Account'
  @description : 'G/L Account Number'
  GLAccount : String(10);
  @title : 'Business Area'
  BusinessArea : String(4);
  @title : 'SD Document'
  @description : 'Sales and Distribution Document Number'
  SalesOrder : String(10);
  @title : 'Item'
  @description : 'Sales Document Item'
  SalesOrderItem : String(6);
  @title : 'Schedule Line Number'
  SalesOrderScheduleLine : String(4);
  @title : 'Subnumber'
  @description : 'Asset Subnumber'
  FixedAsset : String(4);
  @title : 'Order'
  @description : 'Order Number'
  OrderID : String(12);
  @title : 'Unloading Point'
  UnloadingPointName : String(25);
  @title : 'Controlling Area'
  ControllingArea : String(4);
  @title : 'Cost Object'
  CostObject : String(12);
  @title : 'Profit Center'
  ProfitCenter : String(10);
  @title : 'WBS Internal ID'
  @description : 'WBS Element'
  WBSElementInternalID : String(8);
  @title : 'WBS Element'
  @description : 'Work Breakdown Structure Element (WBS Element) Edited'
  WBSElementExternalID : String(24);
  @title : 'Opertn task list no.'
  @description : 'Routing number of operations in the order'
  ProjectNetworkInternalID : String(10);
  @title : 'Commitment Item Short ID'
  CommitmentItemShortID : String(14);
  @title : 'Funds Center'
  FundsCenter : String(16);
  @title : 'Fund'
  Fund : String(10);
  @title : 'Functional Area'
  FunctionalArea : String(16);
  @title : 'Goods Recipient'
  GoodsRecipientName : String(12);
  @title : 'Final Invoice'
  @description : 'Final Invoice Indicator'
  IsFinallyInvoiced : Boolean;
  @title : 'Counter'
  @description : 'Internal counter'
  NetworkActivityInternalID : String(8);
  @title : 'Partner'
  @description : 'Partner account number'
  PartnerAccountNumber : String(10);
  @title : 'Recovery Indicator'
  JointVentureRecoveryCode : String(2);
  @title : 'Reference date'
  @description : 'Reference date for settlement'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  SettlementReferenceDate : Date;
  @title : 'Opertn task list no.'
  @description : 'Routing number of operations in the order'
  OrderInternalID : String(10);
  @title : 'Counter'
  @description : 'General counter for order'
  OrderIntBillOfOperationsItem : String(8);
  @title : 'Tax Code'
  @description : 'Tax on sales/purchases code'
  TaxCode : String(2);
  @title : 'Tax Jurisdiction'
  TaxJurisdiction : String(15);
  @title : 'Non-deductible'
  @description : 'Non-deductible input tax'
  NonDeductibleInputTaxAmount : String;
  @title : 'Activity Type'
  CostCtrActivityType : String(6);
  @title : 'Business Process'
  BusinessProcess : String(12);
  @title : 'Grant'
  GrantID : String(20);
  @title : 'Budget Period'
  BudgetPeriod : String(10);
  @title : 'Earmarked Funds'
  @description : 'Document Number for Earmarked Funds'
  EarmarkedFundsDocument : String(10);
  @title : 'Document Item'
  @description : 'Earmarked Funds: Document Item'
  EarmarkedFundsDocumentItem : String(3);
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  ValidityDate : Date;
  @title : 'Chart of Accounts'
  ChartOfAccounts : String(4);
  @title : 'Service Doc. Type'
  @description : 'Service Document Type'
  ServiceDocumentType : String(4);
  @title : 'Service Document'
  @description : 'Service Document ID'
  ServiceDocument : String(10);
  @title : 'Service Doc. Item'
  @description : 'Service Document Item ID'
  ServiceDocumentItem : String(6);
  @title : 'Created On'
  @description : 'Record Created On'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  CreationDate : Date;
  @title : 'Final AA'
  @description : 'Final Account Assignment Indicator'
  IsAcctLineFinal : Boolean;
  @title : 'Final AA Reason'
  @description : 'Final Account Assignment Reason Code'
  AcctLineFinalReason : String(2);
  @title : 'Company Code'
  CompanyCode : String(4);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message;
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;
  _PurchaseOrderItem : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type;
};

@title : 'Account Assignment (for create)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderAccountAssignment_Type_create {
  @title : 'Purchasing Document'
  @description : 'Purchasing Document Number'
  @mandatory : true
  PurchaseOrder : String(10);
  @title : 'Item'
  @description : 'Item Number of Purchasing Document'
  @mandatory : true
  PurchaseOrderItem : String(5);
  @title : 'Account Assgmt No.'
  @description : 'Sequential Number of Account Assignment'
  @mandatory : true
  AccountAssignmentNumber : String(2);
  @title : 'Cost Center'
  CostCenter : String(10);
  @title : 'Asset'
  @description : 'Main Asset Number'
  MasterFixedAsset : String(12);
  @title : 'Network'
  @description : 'Network Number for Account Assignment'
  ProjectNetwork : String(12);
  @title : 'Oper./Act.'
  @description : 'Operation/Activity Number'
  NetworkActivity : String(4);
  @title : 'Order Unit'
  @description : 'Purchase Order Unit of Measure'
  OrderQuantityUnit : String(3);
  @title : 'Quantity'
  Quantity : String;
  @title : 'Distribution (%)'
  @description : 'Distribution percentage in the case of multiple acct assgt'
  MultipleAcctAssgmtDistrPercent : String;
  @title : 'Currency'
  @description : 'Currency Key'
  DocumentCurrency : String(3);
  @title : 'Net Order Value'
  @description : 'Net Order Value in PO Currency'
  PurgDocNetAmount : String;
  @title : 'G/L Account'
  @description : 'G/L Account Number'
  GLAccount : String(10);
  @title : 'Business Area'
  BusinessArea : String(4);
  @title : 'SD Document'
  @description : 'Sales and Distribution Document Number'
  SalesOrder : String(10);
  @title : 'Item'
  @description : 'Sales Document Item'
  SalesOrderItem : String(6);
  @title : 'Schedule Line Number'
  SalesOrderScheduleLine : String(4);
  @title : 'Subnumber'
  @description : 'Asset Subnumber'
  FixedAsset : String(4);
  @title : 'Order'
  @description : 'Order Number'
  OrderID : String(12);
  @title : 'Unloading Point'
  UnloadingPointName : String(25);
  @title : 'Controlling Area'
  ControllingArea : String(4);
  @title : 'Cost Object'
  CostObject : String(12);
  @title : 'Profit Center'
  ProfitCenter : String(10);
  @title : 'WBS Internal ID'
  @description : 'WBS Element'
  WBSElementInternalID : String(8);
  @title : 'WBS Element'
  @description : 'Work Breakdown Structure Element (WBS Element) Edited'
  WBSElementExternalID : String(24);
  @title : 'Opertn task list no.'
  @description : 'Routing number of operations in the order'
  ProjectNetworkInternalID : String(10);
  @title : 'Commitment Item Short ID'
  CommitmentItemShortID : String(14);
  @title : 'Funds Center'
  FundsCenter : String(16);
  @title : 'Fund'
  Fund : String(10);
  @title : 'Functional Area'
  FunctionalArea : String(16);
  @title : 'Goods Recipient'
  GoodsRecipientName : String(12);
  @title : 'Final Invoice'
  @description : 'Final Invoice Indicator'
  IsFinallyInvoiced : Boolean;
  @title : 'Counter'
  @description : 'Internal counter'
  NetworkActivityInternalID : String(8);
  @title : 'Partner'
  @description : 'Partner account number'
  PartnerAccountNumber : String(10);
  @title : 'Recovery Indicator'
  JointVentureRecoveryCode : String(2);
  @title : 'Reference date'
  @description : 'Reference date for settlement'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  SettlementReferenceDate : Date;
  @title : 'Opertn task list no.'
  @description : 'Routing number of operations in the order'
  OrderInternalID : String(10);
  @title : 'Counter'
  @description : 'General counter for order'
  OrderIntBillOfOperationsItem : String(8);
  @title : 'Tax Code'
  @description : 'Tax on sales/purchases code'
  TaxCode : String(2);
  @title : 'Tax Jurisdiction'
  TaxJurisdiction : String(15);
  @title : 'Non-deductible'
  @description : 'Non-deductible input tax'
  NonDeductibleInputTaxAmount : String;
  @title : 'Activity Type'
  CostCtrActivityType : String(6);
  @title : 'Business Process'
  BusinessProcess : String(12);
  @title : 'Grant'
  GrantID : String(20);
  @title : 'Budget Period'
  BudgetPeriod : String(10);
  @title : 'Earmarked Funds'
  @description : 'Document Number for Earmarked Funds'
  EarmarkedFundsDocument : String(10);
  @title : 'Document Item'
  @description : 'Earmarked Funds: Document Item'
  EarmarkedFundsDocumentItem : String(3);
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  ValidityDate : Date;
  @title : 'Chart of Accounts'
  ChartOfAccounts : String(4);
  @title : 'Service Doc. Type'
  @description : 'Service Document Type'
  ServiceDocumentType : String(4);
  @title : 'Service Document'
  @description : 'Service Document ID'
  ServiceDocument : String(10);
  @title : 'Service Doc. Item'
  @description : 'Service Document Item ID'
  ServiceDocumentItem : String(6);
  @title : 'Created On'
  @description : 'Record Created On'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  CreationDate : Date;
  @title : 'Final AA'
  @description : 'Final Account Assignment Indicator'
  IsAcctLineFinal : Boolean;
  @title : 'Final AA Reason'
  @description : 'Final Account Assignment Reason Code'
  AcctLineFinalReason : String(2);
  @title : 'Company Code'
  CompanyCode : String(4);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message_create;
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type_create;
  _PurchaseOrderItem : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type_create;
};

@title : 'Account Assignment (for update)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderAccountAssignment_Type_update {
  @title : 'Cost Center'
  CostCenter : String(10);
  @title : 'Asset'
  @description : 'Main Asset Number'
  MasterFixedAsset : String(12);
  @title : 'Network'
  @description : 'Network Number for Account Assignment'
  ProjectNetwork : String(12);
  @title : 'Oper./Act.'
  @description : 'Operation/Activity Number'
  NetworkActivity : String(4);
  @title : 'Order Unit'
  @description : 'Purchase Order Unit of Measure'
  OrderQuantityUnit : String(3);
  @title : 'Quantity'
  Quantity : String;
  @title : 'Distribution (%)'
  @description : 'Distribution percentage in the case of multiple acct assgt'
  MultipleAcctAssgmtDistrPercent : String;
  @title : 'Currency'
  @description : 'Currency Key'
  DocumentCurrency : String(3);
  @title : 'Net Order Value'
  @description : 'Net Order Value in PO Currency'
  PurgDocNetAmount : String;
  @title : 'G/L Account'
  @description : 'G/L Account Number'
  GLAccount : String(10);
  @title : 'Business Area'
  BusinessArea : String(4);
  @title : 'SD Document'
  @description : 'Sales and Distribution Document Number'
  SalesOrder : String(10);
  @title : 'Item'
  @description : 'Sales Document Item'
  SalesOrderItem : String(6);
  @title : 'Schedule Line Number'
  SalesOrderScheduleLine : String(4);
  @title : 'Subnumber'
  @description : 'Asset Subnumber'
  FixedAsset : String(4);
  @title : 'Order'
  @description : 'Order Number'
  OrderID : String(12);
  @title : 'Unloading Point'
  UnloadingPointName : String(25);
  @title : 'Controlling Area'
  ControllingArea : String(4);
  @title : 'Cost Object'
  CostObject : String(12);
  @title : 'Profit Center'
  ProfitCenter : String(10);
  @title : 'WBS Internal ID'
  @description : 'WBS Element'
  WBSElementInternalID : String(8);
  @title : 'WBS Element'
  @description : 'Work Breakdown Structure Element (WBS Element) Edited'
  WBSElementExternalID : String(24);
  @title : 'Opertn task list no.'
  @description : 'Routing number of operations in the order'
  ProjectNetworkInternalID : String(10);
  @title : 'Commitment Item Short ID'
  CommitmentItemShortID : String(14);
  @title : 'Funds Center'
  FundsCenter : String(16);
  @title : 'Fund'
  Fund : String(10);
  @title : 'Functional Area'
  FunctionalArea : String(16);
  @title : 'Goods Recipient'
  GoodsRecipientName : String(12);
  @title : 'Final Invoice'
  @description : 'Final Invoice Indicator'
  IsFinallyInvoiced : Boolean;
  @title : 'Counter'
  @description : 'Internal counter'
  NetworkActivityInternalID : String(8);
  @title : 'Partner'
  @description : 'Partner account number'
  PartnerAccountNumber : String(10);
  @title : 'Recovery Indicator'
  JointVentureRecoveryCode : String(2);
  @title : 'Reference date'
  @description : 'Reference date for settlement'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  SettlementReferenceDate : Date;
  @title : 'Opertn task list no.'
  @description : 'Routing number of operations in the order'
  OrderInternalID : String(10);
  @title : 'Counter'
  @description : 'General counter for order'
  OrderIntBillOfOperationsItem : String(8);
  @title : 'Tax Code'
  @description : 'Tax on sales/purchases code'
  TaxCode : String(2);
  @title : 'Tax Jurisdiction'
  TaxJurisdiction : String(15);
  @title : 'Non-deductible'
  @description : 'Non-deductible input tax'
  NonDeductibleInputTaxAmount : String;
  @title : 'Activity Type'
  CostCtrActivityType : String(6);
  @title : 'Business Process'
  BusinessProcess : String(12);
  @title : 'Grant'
  GrantID : String(20);
  @title : 'Budget Period'
  BudgetPeriod : String(10);
  @title : 'Earmarked Funds'
  @description : 'Document Number for Earmarked Funds'
  EarmarkedFundsDocument : String(10);
  @title : 'Document Item'
  @description : 'Earmarked Funds: Document Item'
  EarmarkedFundsDocumentItem : String(3);
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  ValidityDate : Date;
  @title : 'Chart of Accounts'
  ChartOfAccounts : String(4);
  @title : 'Service Doc. Type'
  @description : 'Service Document Type'
  ServiceDocumentType : String(4);
  @title : 'Service Document'
  @description : 'Service Document ID'
  ServiceDocument : String(10);
  @title : 'Service Doc. Item'
  @description : 'Service Document Item ID'
  ServiceDocumentItem : String(6);
  @title : 'Created On'
  @description : 'Record Created On'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  CreationDate : Date;
  @title : 'Final AA'
  @description : 'Final Account Assignment Indicator'
  IsAcctLineFinal : Boolean;
  @title : 'Final AA Reason'
  @description : 'Final Account Assignment Reason Code'
  AcctLineFinalReason : String(2);
  @title : 'Company Code'
  CompanyCode : String(4);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message_update;
};

@title : 'Value Added Service Item'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POItemValueAddedService_Type {
  @title : 'Reference Document'
  @description : 'Reference Document Number'
  PurchaseOrder : String(10);
  @title : 'Reference item'
  @description : 'Item of reference document'
  PurchaseOrderItem : String(5);
  @title : 'VAS Service Types'
  ValueAddedServiceType : String(2);
  @title : 'VAS Sub Services'
  ValueAddedSubServiceType : String(5);
  @title : 'Material Number'
  @description : 'VAS Material Number'
  ValueAddedServiceProduct : String(40);
  @title : 'Req Relevance'
  @description : 'Requirement Relevancy Flag for VAS Material'
  ValAddedSrvcHasToBeOrdered : Boolean;
  @title : 'Increment'
  @description : 'VAS Increment'
  ValAddedSrvcIncrement : String(4);
  @title : 'VAS Charge Code'
  @description : 'VAS Charge Codes'
  ValueAddedServiceChargeCode : String(3);
  @title : 'Manual Entry Ind.'
  @description : 'Manual Entry Indicator'
  ValAddedSrvcIsCreatedManually : Boolean;
  @title : 'VAS Del. Indicator'
  @description : 'VAS Deletion Indicator'
  ValueAddedServiceDeletionCode : String(1);
  @title : 'VAS Item Number'
  ValAddedSrvcItemNumberInMM : String(5);
  @title : 'Field1'
  @description : 'VAS Field 1 for Free Use by Customer'
  ValueAddedServiceText1 : String(20);
  @title : 'Field2'
  @description : 'VAS Field 2 for Free Use by Customer'
  ValueAddedServiceText2 : String(20);
  @title : 'Field3'
  @description : 'VAS Field 3 for Free Use by Customer'
  ValueAddedServiceText3 : String(20);
  ValueAddedServiceLongText : String(132);
  @title : 'Transaction Number'
  ValAddedSrvcTransactionNumber : String(10);
  @title : 'Item Group'
  ValAddedSrvcItemGroup : String(5);
  @title : 'Item Number'
  ValAddedSrvcItemNumber : String(5);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message;
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;
  _PurchaseOrderItem : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type;
};

@title : 'Value Added Service Item (for create)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POItemValueAddedService_Type_create {
  @title : 'Reference Document'
  @description : 'Reference Document Number'
  @mandatory : true
  PurchaseOrder : String(10);
  @title : 'Reference item'
  @description : 'Item of reference document'
  @mandatory : true
  PurchaseOrderItem : String(5);
  @title : 'VAS Service Types'
  @mandatory : true
  ValueAddedServiceType : String(2);
  @title : 'VAS Sub Services'
  @mandatory : true
  ValueAddedSubServiceType : String(5);
  @title : 'Material Number'
  @description : 'VAS Material Number'
  ValueAddedServiceProduct : String(40);
  @title : 'Req Relevance'
  @description : 'Requirement Relevancy Flag for VAS Material'
  ValAddedSrvcHasToBeOrdered : Boolean;
  @title : 'Increment'
  @description : 'VAS Increment'
  ValAddedSrvcIncrement : String(4);
  @title : 'VAS Charge Code'
  @description : 'VAS Charge Codes'
  ValueAddedServiceChargeCode : String(3);
  @title : 'Field1'
  @description : 'VAS Field 1 for Free Use by Customer'
  ValueAddedServiceText1 : String(20);
  @title : 'Field2'
  @description : 'VAS Field 2 for Free Use by Customer'
  ValueAddedServiceText2 : String(20);
  @title : 'Field3'
  @description : 'VAS Field 3 for Free Use by Customer'
  ValueAddedServiceText3 : String(20);
  ValueAddedServiceLongText : String(132);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message_create;
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type_create;
  _PurchaseOrderItem : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type_create;
};

@title : 'Value Added Service Item (for update)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POItemValueAddedService_Type_update {
  @title : 'Material Number'
  @description : 'VAS Material Number'
  ValueAddedServiceProduct : String(40);
  @title : 'Req Relevance'
  @description : 'Requirement Relevancy Flag for VAS Material'
  ValAddedSrvcHasToBeOrdered : Boolean;
  @title : 'Increment'
  @description : 'VAS Increment'
  ValAddedSrvcIncrement : String(4);
  @title : 'VAS Charge Code'
  @description : 'VAS Charge Codes'
  ValueAddedServiceChargeCode : String(3);
  @title : 'Field1'
  @description : 'VAS Field 1 for Free Use by Customer'
  ValueAddedServiceText1 : String(20);
  @title : 'Field2'
  @description : 'VAS Field 2 for Free Use by Customer'
  ValueAddedServiceText2 : String(20);
  @title : 'Field3'
  @description : 'VAS Field 3 for Free Use by Customer'
  ValueAddedServiceText3 : String(20);
  ValueAddedServiceLongText : String(132);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message_update;
};

@title : 'Process Next Plants for Purchase Order Item Returns API View'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_ProcNxtPlantsForPurOrdItmRets_Type {
  @title : 'Purchase Order'
  @description : 'Purchase Order Number'
  PurchaseOrder : String(10);
  @title : 'Purchase Order Item'
  @description : 'Item Number of Purchase Order'
  PurchaseOrderItem : String(5);
  @title : 'Counter'
  NumberOfNextPlants : String(2);
  @title : 'Next Plant'
  NextPlantForFollowUpActivity : String(4);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message;
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;
  _PurchaseOrderItemReturn : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItemReturn_Type;
};

@title : 'Process Next Plants for Purchase Order Item Returns API View (for create)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_ProcNxtPlantsForPurOrdItmRets_Type_create {
  @title : 'Purchase Order'
  @description : 'Purchase Order Number'
  @mandatory : true
  PurchaseOrder : String(10);
  @title : 'Purchase Order Item'
  @description : 'Item Number of Purchase Order'
  @mandatory : true
  PurchaseOrderItem : String(5);
  @title : 'Counter'
  @mandatory : true
  NumberOfNextPlants : String(2);
  @title : 'Next Plant'
  NextPlantForFollowUpActivity : String(4);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message_create;
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type_create;
  _PurchaseOrderItemReturn : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItemReturn_Type_create;
};

@title : 'Process Next Plants for Purchase Order Item Returns API View (for update)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_ProcNxtPlantsForPurOrdItmRets_Type_update {
  @title : 'Next Plant'
  NextPlantForFollowUpActivity : String(4);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message_update;
};

@title : 'Item Delivery Address'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurOrderItemDeliveryAddress_Type {
  @title : 'Purchasing Document'
  @description : 'Purchasing Document Number'
  PurchaseOrder : String(10);
  @title : 'Purchase Order Item'
  @description : 'Item Number of Purchase Order'
  PurchaseOrderItem : String(5);
  @title : 'Address'
  @description : 'Manual address number in purchasing document item'
  DeliveryAddressID : String(10);
  @title : 'Address Number'
  AddressID : String(10);
  @title : 'Person Number'
  AddressPersonID : String(10);
  @title : 'Address Version'
  @description : 'Version ID for International Addresses'
  AddressRepresentationCode : String(1);
  @title : 'Language Key'
  CorrespondenceLanguage : String(2);
  @title : 'Comm. Method'
  @description : 'Communication Method (Key) (Business Address Services)'
  PrfrdCommMediumType : String(3);
  @title : 'Full Name'
  @description : 'Full Name of Person'
  AddresseeFullName : String(80);
  @title : 'Name'
  @description : 'Name 1'
  OrganizationName1 : String(40);
  @title : 'Name 2'
  OrganizationName2 : String(40);
  @title : 'Name 3'
  OrganizationName3 : String(40);
  @title : 'Name 4'
  OrganizationName4 : String(40);
  @title : 'Search Term 1'
  AddressSearchTerm1 : String(20);
  @title : 'Search Term 2'
  AddressSearchTerm2 : String(20);
  @title : 'City'
  CityName : String(40);
  @title : 'District'
  DistrictName : String(40);
  @title : 'Different City'
  @description : 'City (different from postal city)'
  VillageName : String(40);
  @title : 'Postal Code'
  @description : 'City postal code'
  PostalCode : String(10);
  @title : 'Company Postal Code'
  @description : 'Company Postal Code (for Large Customers)'
  CompanyPostalCode : String(10);
  @title : 'Street'
  StreetName : String(60);
  @title : 'Street 2'
  StreetPrefixName1 : String(40);
  @title : 'Street 3'
  StreetPrefixName2 : String(40);
  @title : 'Street 4'
  StreetSuffixName1 : String(40);
  @title : 'Street 5'
  StreetSuffixName2 : String(40);
  @title : 'House Number'
  HouseNumber : String(10);
  @title : 'Supplement'
  @description : 'House number supplement'
  HouseNumberSupplementText : String(10);
  @title : 'Building Code'
  @description : 'Building (Number or Code)'
  Building : String(20);
  @title : 'Floor'
  @description : 'Floor in building'
  Floor : String(10);
  @title : 'Room Number'
  @description : 'Room or Apartment Number'
  RoomNumber : String(10);
  @title : 'Country/Region Key'
  Country : String(3);
  @title : 'Region'
  @description : 'Region (State, Province, County)'
  Region : String(3);
  @title : 'Title Key'
  @description : 'Form-of-Address Key'
  FormOfAddress : String(4);
  @title : 'Tax Jurisdiction'
  TaxJurisdiction : String(15);
  @title : 'Transportation Zone'
  @description : 'Transportation zone to or from which the goods are delivered'
  TransportZone : String(10);
  @title : 'PO Box'
  POBox : String(10);
  @title : 'PO Box w/o No.'
  @description : 'Flag: PO Box Without Number'
  POBoxIsWithoutNumber : Boolean;
  @title : 'PO Box Postal Code'
  POBoxPostalCode : String(10);
  @title : 'PO Box Lobby'
  POBoxLobbyName : String(40);
  @title : 'PO Box City'
  @description : 'PO Box city'
  POBoxDeviatingCityName : String(40);
  @title : 'PO Box Region'
  @description : 'Region for PO Box (Country/Region, State, Province, ...)'
  POBoxDeviatingRegion : String(3);
  @title : 'PO Box Ctry/Region'
  @description : 'PO Box of Country/Region'
  POBoxDeviatingCountry : String(3);
  @title : 'c/o'
  @description : 'c/o name'
  CareOfName : String(40);
  @title : 'Delvry Serv Type'
  @description : 'Type of Delivery Service'
  DeliveryServiceTypeCode : String(4);
  @title : 'Delivery Service No.'
  @description : 'Number of Delivery Service'
  DeliveryServiceNumber : String(10);
  @title : 'Time Zone'
  @description : 'Address Time Zone'
  AddressTimeZone : String(6);
  @title : 'E-Mail Address'
  EmailAddress : String(241);
  @title : 'Test stat./City file'
  @description : 'City file test status'
  RegionalStructureCheckStatus : String(1);
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;
  _PurchaseOrderItem : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type;
};

@title : 'Item Delivery Address (for create)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurOrderItemDeliveryAddress_Type_create {
  @title : 'Purchasing Document'
  @description : 'Purchasing Document Number'
  @mandatory : true
  PurchaseOrder : String(10);
  @title : 'Purchase Order Item'
  @description : 'Item Number of Purchase Order'
  @mandatory : true
  PurchaseOrderItem : String(5);
  @title : 'Address'
  @description : 'Manual address number in purchasing document item'
  @mandatory : true
  DeliveryAddressID : String(10);
  @title : 'Address Number'
  AddressID : String(10);
  @title : 'Person Number'
  AddressPersonID : String(10);
  @title : 'Address Version'
  @description : 'Version ID for International Addresses'
  AddressRepresentationCode : String(1);
  @title : 'Language Key'
  CorrespondenceLanguage : String(2);
  @title : 'Comm. Method'
  @description : 'Communication Method (Key) (Business Address Services)'
  PrfrdCommMediumType : String(3);
  @title : 'Full Name'
  @description : 'Full Name of Person'
  AddresseeFullName : String(80);
  @title : 'Name'
  @description : 'Name 1'
  OrganizationName1 : String(40);
  @title : 'Name 2'
  OrganizationName2 : String(40);
  @title : 'Name 3'
  OrganizationName3 : String(40);
  @title : 'Name 4'
  OrganizationName4 : String(40);
  @title : 'Search Term 1'
  AddressSearchTerm1 : String(20);
  @title : 'Search Term 2'
  AddressSearchTerm2 : String(20);
  @title : 'City'
  CityName : String(40);
  @title : 'District'
  DistrictName : String(40);
  @title : 'Different City'
  @description : 'City (different from postal city)'
  VillageName : String(40);
  @title : 'Postal Code'
  @description : 'City postal code'
  PostalCode : String(10);
  @title : 'Company Postal Code'
  @description : 'Company Postal Code (for Large Customers)'
  CompanyPostalCode : String(10);
  @title : 'Street'
  StreetName : String(60);
  @title : 'Street 2'
  StreetPrefixName1 : String(40);
  @title : 'Street 3'
  StreetPrefixName2 : String(40);
  @title : 'Street 4'
  StreetSuffixName1 : String(40);
  @title : 'Street 5'
  StreetSuffixName2 : String(40);
  @title : 'House Number'
  HouseNumber : String(10);
  @title : 'Supplement'
  @description : 'House number supplement'
  HouseNumberSupplementText : String(10);
  @title : 'Building Code'
  @description : 'Building (Number or Code)'
  Building : String(20);
  @title : 'Floor'
  @description : 'Floor in building'
  Floor : String(10);
  @title : 'Room Number'
  @description : 'Room or Apartment Number'
  RoomNumber : String(10);
  @title : 'Country/Region Key'
  Country : String(3);
  @title : 'Region'
  @description : 'Region (State, Province, County)'
  Region : String(3);
  @title : 'Title Key'
  @description : 'Form-of-Address Key'
  FormOfAddress : String(4);
  @title : 'Tax Jurisdiction'
  TaxJurisdiction : String(15);
  @title : 'Transportation Zone'
  @description : 'Transportation zone to or from which the goods are delivered'
  TransportZone : String(10);
  @title : 'PO Box'
  POBox : String(10);
  @title : 'PO Box w/o No.'
  @description : 'Flag: PO Box Without Number'
  POBoxIsWithoutNumber : Boolean;
  @title : 'PO Box Postal Code'
  POBoxPostalCode : String(10);
  @title : 'PO Box Lobby'
  POBoxLobbyName : String(40);
  @title : 'PO Box City'
  @description : 'PO Box city'
  POBoxDeviatingCityName : String(40);
  @title : 'PO Box Region'
  @description : 'Region for PO Box (Country/Region, State, Province, ...)'
  POBoxDeviatingRegion : String(3);
  @title : 'PO Box Ctry/Region'
  @description : 'PO Box of Country/Region'
  POBoxDeviatingCountry : String(3);
  @title : 'c/o'
  @description : 'c/o name'
  CareOfName : String(40);
  @title : 'Delvry Serv Type'
  @description : 'Type of Delivery Service'
  DeliveryServiceTypeCode : String(4);
  @title : 'Delivery Service No.'
  @description : 'Number of Delivery Service'
  DeliveryServiceNumber : String(10);
  @title : 'Time Zone'
  @description : 'Address Time Zone'
  AddressTimeZone : String(6);
  @title : 'E-Mail Address'
  EmailAddress : String(241);
  @title : 'Test stat./City file'
  @description : 'City file test status'
  RegionalStructureCheckStatus : String(1);
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type_create;
  _PurchaseOrderItem : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type_create;
};

@title : 'Item Delivery Address (for update)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurOrderItemDeliveryAddress_Type_update {
  @title : 'Address Number'
  AddressID : String(10);
  @title : 'Person Number'
  AddressPersonID : String(10);
  @title : 'Address Version'
  @description : 'Version ID for International Addresses'
  AddressRepresentationCode : String(1);
  @title : 'Language Key'
  CorrespondenceLanguage : String(2);
  @title : 'Comm. Method'
  @description : 'Communication Method (Key) (Business Address Services)'
  PrfrdCommMediumType : String(3);
  @title : 'Full Name'
  @description : 'Full Name of Person'
  AddresseeFullName : String(80);
  @title : 'Name'
  @description : 'Name 1'
  OrganizationName1 : String(40);
  @title : 'Name 2'
  OrganizationName2 : String(40);
  @title : 'Name 3'
  OrganizationName3 : String(40);
  @title : 'Name 4'
  OrganizationName4 : String(40);
  @title : 'Search Term 1'
  AddressSearchTerm1 : String(20);
  @title : 'Search Term 2'
  AddressSearchTerm2 : String(20);
  @title : 'City'
  CityName : String(40);
  @title : 'District'
  DistrictName : String(40);
  @title : 'Different City'
  @description : 'City (different from postal city)'
  VillageName : String(40);
  @title : 'Postal Code'
  @description : 'City postal code'
  PostalCode : String(10);
  @title : 'Company Postal Code'
  @description : 'Company Postal Code (for Large Customers)'
  CompanyPostalCode : String(10);
  @title : 'Street'
  StreetName : String(60);
  @title : 'Street 2'
  StreetPrefixName1 : String(40);
  @title : 'Street 3'
  StreetPrefixName2 : String(40);
  @title : 'Street 4'
  StreetSuffixName1 : String(40);
  @title : 'Street 5'
  StreetSuffixName2 : String(40);
  @title : 'House Number'
  HouseNumber : String(10);
  @title : 'Supplement'
  @description : 'House number supplement'
  HouseNumberSupplementText : String(10);
  @title : 'Building Code'
  @description : 'Building (Number or Code)'
  Building : String(20);
  @title : 'Floor'
  @description : 'Floor in building'
  Floor : String(10);
  @title : 'Room Number'
  @description : 'Room or Apartment Number'
  RoomNumber : String(10);
  @title : 'Country/Region Key'
  Country : String(3);
  @title : 'Region'
  @description : 'Region (State, Province, County)'
  Region : String(3);
  @title : 'Title Key'
  @description : 'Form-of-Address Key'
  FormOfAddress : String(4);
  @title : 'Tax Jurisdiction'
  TaxJurisdiction : String(15);
  @title : 'Transportation Zone'
  @description : 'Transportation zone to or from which the goods are delivered'
  TransportZone : String(10);
  @title : 'PO Box'
  POBox : String(10);
  @title : 'PO Box w/o No.'
  @description : 'Flag: PO Box Without Number'
  POBoxIsWithoutNumber : Boolean;
  @title : 'PO Box Postal Code'
  POBoxPostalCode : String(10);
  @title : 'PO Box Lobby'
  POBoxLobbyName : String(40);
  @title : 'PO Box City'
  @description : 'PO Box city'
  POBoxDeviatingCityName : String(40);
  @title : 'PO Box Region'
  @description : 'Region for PO Box (Country/Region, State, Province, ...)'
  POBoxDeviatingRegion : String(3);
  @title : 'PO Box Ctry/Region'
  @description : 'PO Box of Country/Region'
  POBoxDeviatingCountry : String(3);
  @title : 'c/o'
  @description : 'c/o name'
  CareOfName : String(40);
  @title : 'Delvry Serv Type'
  @description : 'Type of Delivery Service'
  DeliveryServiceTypeCode : String(4);
  @title : 'Delivery Service No.'
  @description : 'Number of Delivery Service'
  DeliveryServiceNumber : String(10);
  @title : 'Time Zone'
  @description : 'Address Time Zone'
  AddressTimeZone : String(6);
  @title : 'E-Mail Address'
  EmailAddress : String(241);
  @title : 'Test stat./City file'
  @description : 'City file test status'
  RegionalStructureCheckStatus : String(1);
};

@title : 'Purchase Order'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type {
  @title : 'Purchase Order'
  @description : 'Purchase Order Number'
  PurchaseOrder : String(10);
  @title : 'Purchasing Doc. Type'
  @description : 'Purchasing Document Type'
  PurchaseOrderType : String(4);
  @title : 'Control indicator'
  @description : 'Control indicator for purchasing document type'
  PurchaseOrderSubtype : String(1);
  @title : 'Status'
  @description : 'Status of Purchasing Document'
  PurchasingDocumentOrigin : String(1);
  @title : 'Process Indicator'
  @description : 'Process Indicator for Purchase Order'
  PurchasingDocumentProcessCode : String(3);
  @title : 'Created By'
  @description : 'User of person who created a purchasing document'
  CreatedByUser : String(12);
  @title : 'Created On'
  @description : 'Creation Date of Purchasing Document'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  CreationDate : Date;
  @title : 'Purchase Order Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  PurchaseOrderDate : Date;
  @title : 'Last Changed'
  @description : 'Change Time Stamp'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13T15:51:04Z'
  LastChangeDateTime : Timestamp;
  @title : 'Validity Per. Start'
  @description : 'Start of Validity Period'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  ValidityStartDate : Date;
  @title : 'Validity Period End'
  @description : 'End of Validity Period'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  ValidityEndDate : Date;
  @title : 'Language Key'
  Language : String(2);
  @title : 'Deletion Code'
  @description : 'Purchase Order Deletion Code'
  PurchaseOrderDeletionCode : String(1);
  @title : 'Subject to Release'
  @description : 'Release Not Yet Completely Effected'
  ReleaseIsNotCompleted : Boolean;
  @title : 'Incomplete'
  @description : 'Purchase order not yet complete'
  PurchasingCompletenessStatus : Boolean;
  @title : 'Proc. State'
  @description : 'Purchasing Document Processing State'
  PurchasingProcessingStatus : String(2);
  @title : 'Release State'
  PurgReleaseSequenceStatus : String(8);
  @title : 'Release indicator'
  @description : 'Release Indicator: Purchasing Document'
  ReleaseCode : String(1);
  @title : 'Release Strategy'
  PurchasingReleaseStrategy : String(2);
  @title : 'Reason for Canc.'
  @description : 'Reason for Cancellation'
  PurgReasonForDocCancellation : String(2);
  @title : 'Company Code'
  CompanyCode : String(4);
  @title : 'Purch. Organization'
  @description : 'Purchasing Organization'
  PurchasingOrganization : String(4);
  @title : 'Purchasing Group'
  PurchasingGroup : String(3);
  @title : 'Supplier'
  Supplier : String(10);
  @title : 'Address Number'
  ManualSupplierAddressID : String(10);
  @title : 'Address Number'
  SupplierAddressID : String(10);
  @title : 'Salesperson'
  @description : 'Responsible Salesperson at Supplier''s Office'
  SupplierRespSalesPersonName : String(30);
  @title : 'Supplier Phone'
  @description : 'Supplier''s Phone Number'
  SupplierPhoneNumber : String(16);
  @title : 'Goods Supplier'
  SupplyingSupplier : String(10);
  @title : 'Supplying Plant'
  @description : 'Supplying (issuing) plant in case of stock transport order'
  SupplyingPlant : String(4);
  @title : 'Invoicing Party'
  @description : 'Different Invoicing Party'
  InvoicingParty : String(10);
  @title : 'Customer'
  @description : 'Customer Number'
  Customer : String(10);
  @title : 'Outline agreement'
  @description : 'Number of principal purchase agreement'
  PurchaseContract : String(10);
  @title : 'Quotation'
  @description : 'Quotation Number'
  SupplierQuotationExternalID : String(10);
  @title : 'Quotation Date'
  @description : 'Quotation Submission Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  QuotationSubmissionDate : Date;
  @title : 'Subitem Interval'
  @description : 'Item Number Interval for Subitems'
  ItemNumberIntervalForSubItems : String(5);
  @title : 'Payment Terms'
  @description : 'Terms of Payment Key'
  PaymentTerms : String(4);
  @title : 'Days 1'
  @description : 'Cash Discount Days 1'
  CashDiscount1Days : String;
  @title : 'Days 2'
  @description : 'Cash Discount Days 2'
  CashDiscount2Days : String;
  @title : 'Days Net'
  @description : 'Net Payment Terms Period'
  NetPaymentDays : String;
  @title : 'CD Percentage 1'
  @description : 'Cash Discount Percentage 1'
  CashDiscount1Percent : String;
  @title : 'CD Percentage 2'
  @description : 'Cash Discount Percentage 2'
  CashDiscount2Percent : String;
  @title : 'Down Payment'
  @description : 'Down Payment Indicator'
  DownPaymentType : String(4);
  @title : 'Down Payment %'
  @description : 'Down Payment Percentage'
  DownPaymentPercentageOfTotAmt : String;
  @title : 'Down Payment Amount'
  @description : 'Down Payment Amount in Document Currency'
  DownPaymentAmount : String;
  @title : 'Due Date for DP'
  @description : 'Due Date for Down Payment'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  DownPaymentDueDate : Date;
  @title : 'Incoterms'
  @description : 'Incoterms (Part 1)'
  IncotermsClassification : String(3);
  @title : 'Incoterms (Part 2)'
  IncotermsTransferLocation : String(28);
  @title : 'Incoterms Version'
  IncotermsVersion : String(4);
  @title : 'Incoterms Location 1'
  IncotermsLocation1 : String(70);
  @title : 'Incoterms Location 2'
  IncotermsLocation2 : String(70);
  @title : 'Intrastat Relevance'
  @description : 'Relevant for Intrastat Reporting'
  IsIntrastatReportingRelevant : Boolean;
  @title : 'Intrastat Exclusion'
  @description : 'Exclude from Intrastat Reporting'
  IsIntrastatReportingExcluded : Boolean;
  @title : 'Your Reference'
  CorrespncExternalReference : String(12);
  @title : 'Our Reference'
  CorrespncInternalReference : String(12);
  @title : 'Doc. Condition No.'
  @description : 'Number of the Document Condition'
  PricingDocument : String(10);
  @title : 'Procedure'
  @description : 'Procedure (Pricing, Output Control, Acct. Det., Costing,...)'
  PricingProcedure : String(6);
  @title : 'Currency'
  @description : 'Currency Key'
  DocumentCurrency : String(3);
  @title : 'Exchange Rate'
  ExchangeRate : String;
  @title : 'Fixed Exchange Rate'
  @description : 'Indicator for Fixed Exchange Rate'
  ExchangeRateIsFixed : Boolean;
  @title : 'Reporting C/R'
  @description : 'Country/Region for Tax Report'
  TaxReturnCountry : String(3);
  @title : 'Ctry/Rgn Sls Tax No.'
  @description : 'Country/Region of Sales Tax ID Number'
  VATRegistrationCountry : String(3);
  @title : 'Supplier Check Sts'
  @description : 'Product Compliance Supplier Check Status (All Items)'
  PurgAggrgdProdCmplncSuplrSts : String(1);
  @title : 'Prod. Marktablty Sts'
  @description : 'Product Marketability Status (All Items)'
  PurgAggrgdProdMarketabilitySts : String(1);
  @title : 'Sfty Data Sheet Sts'
  @description : 'Safety Data Sheet Status (All Items)'
  PurgAggrgdSftyDataSheetStatus : String(1);
  @title : 'Dangerous Goods Sts'
  @description : 'Dangerous Goods Status (All Items)'
  PurgProdCmplncTotDngrsGoodsSts : String(1);
  @title : 'Collective Number'
  PurchasingCollectiveNumber : String(10);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message;
  _PurchaseOrderItem : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type;
  _PurchaseOrderNote : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderNote_Type;
  _PurchaseOrderPartner : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderPartner_Type;
  _SupplierAddress : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderSupplierAddress_Type;
};

@title : 'Purchase Order (for create)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type_create {
  @title : 'Purchase Order'
  @description : 'Purchase Order Number'
  @mandatory : true
  PurchaseOrder : String(10);
  @title : 'Purchasing Doc. Type'
  @description : 'Purchasing Document Type'
  @mandatory : true
  PurchaseOrderType : String(4);
  @title : 'Process Indicator'
  @description : 'Process Indicator for Purchase Order'
  PurchasingDocumentProcessCode : String(3);
  @title : 'Purchase Order Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  PurchaseOrderDate : Date;
  @title : 'Validity Per. Start'
  @description : 'Start of Validity Period'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  ValidityStartDate : Date;
  @title : 'Validity Period End'
  @description : 'End of Validity Period'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  ValidityEndDate : Date;
  @title : 'Language Key'
  Language : String(2);
  @title : 'Incomplete'
  @description : 'Purchase order not yet complete'
  PurchasingCompletenessStatus : Boolean;
  @title : 'Release State'
  PurgReleaseSequenceStatus : String(8);
  @title : 'Release indicator'
  @description : 'Release Indicator: Purchasing Document'
  ReleaseCode : String(1);
  @title : 'Release Strategy'
  PurchasingReleaseStrategy : String(2);
  @title : 'Reason for Canc.'
  @description : 'Reason for Cancellation'
  PurgReasonForDocCancellation : String(2);
  @title : 'Company Code'
  CompanyCode : String(4);
  @title : 'Purch. Organization'
  @description : 'Purchasing Organization'
  PurchasingOrganization : String(4);
  @title : 'Purchasing Group'
  PurchasingGroup : String(3);
  @title : 'Supplier'
  @mandatory : true
  Supplier : String(10);
  @title : 'Address Number'
  SupplierAddressID : String(10);
  @title : 'Salesperson'
  @description : 'Responsible Salesperson at Supplier''s Office'
  SupplierRespSalesPersonName : String(30);
  @title : 'Supplier Phone'
  @description : 'Supplier''s Phone Number'
  SupplierPhoneNumber : String(16);
  @title : 'Goods Supplier'
  SupplyingSupplier : String(10);
  @title : 'Supplying Plant'
  @description : 'Supplying (issuing) plant in case of stock transport order'
  SupplyingPlant : String(4);
  @title : 'Invoicing Party'
  @description : 'Different Invoicing Party'
  InvoicingParty : String(10);
  @title : 'Customer'
  @description : 'Customer Number'
  Customer : String(10);
  @title : 'Outline agreement'
  @description : 'Number of principal purchase agreement'
  PurchaseContract : String(10);
  @title : 'Quotation'
  @description : 'Quotation Number'
  SupplierQuotationExternalID : String(10);
  @title : 'Quotation Date'
  @description : 'Quotation Submission Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  QuotationSubmissionDate : Date;
  @title : 'Subitem Interval'
  @description : 'Item Number Interval for Subitems'
  ItemNumberIntervalForSubItems : String(5);
  @title : 'Payment Terms'
  @description : 'Terms of Payment Key'
  PaymentTerms : String(4);
  @title : 'Days 1'
  @description : 'Cash Discount Days 1'
  CashDiscount1Days : String;
  @title : 'Days 2'
  @description : 'Cash Discount Days 2'
  CashDiscount2Days : String;
  @title : 'Days Net'
  @description : 'Net Payment Terms Period'
  NetPaymentDays : String;
  @title : 'CD Percentage 1'
  @description : 'Cash Discount Percentage 1'
  CashDiscount1Percent : String;
  @title : 'CD Percentage 2'
  @description : 'Cash Discount Percentage 2'
  CashDiscount2Percent : String;
  @title : 'Down Payment'
  @description : 'Down Payment Indicator'
  DownPaymentType : String(4);
  @title : 'Down Payment %'
  @description : 'Down Payment Percentage'
  DownPaymentPercentageOfTotAmt : String;
  @title : 'Down Payment Amount'
  @description : 'Down Payment Amount in Document Currency'
  DownPaymentAmount : String;
  @title : 'Due Date for DP'
  @description : 'Due Date for Down Payment'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  DownPaymentDueDate : Date;
  @title : 'Incoterms'
  @description : 'Incoterms (Part 1)'
  IncotermsClassification : String(3);
  @title : 'Incoterms (Part 2)'
  IncotermsTransferLocation : String(28);
  @title : 'Incoterms Version'
  IncotermsVersion : String(4);
  @title : 'Incoterms Location 1'
  IncotermsLocation1 : String(70);
  @title : 'Incoterms Location 2'
  IncotermsLocation2 : String(70);
  @title : 'Intrastat Relevance'
  @description : 'Relevant for Intrastat Reporting'
  IsIntrastatReportingRelevant : Boolean;
  @title : 'Intrastat Exclusion'
  @description : 'Exclude from Intrastat Reporting'
  IsIntrastatReportingExcluded : Boolean;
  @title : 'Your Reference'
  CorrespncExternalReference : String(12);
  @title : 'Our Reference'
  CorrespncInternalReference : String(12);
  @title : 'Doc. Condition No.'
  @description : 'Number of the Document Condition'
  PricingDocument : String(10);
  @title : 'Procedure'
  @description : 'Procedure (Pricing, Output Control, Acct. Det., Costing,...)'
  PricingProcedure : String(6);
  @title : 'Currency'
  @description : 'Currency Key'
  DocumentCurrency : String(3);
  @title : 'Exchange Rate'
  ExchangeRate : String;
  @title : 'Fixed Exchange Rate'
  @description : 'Indicator for Fixed Exchange Rate'
  ExchangeRateIsFixed : Boolean;
  @title : 'Reporting C/R'
  @description : 'Country/Region for Tax Report'
  TaxReturnCountry : String(3);
  @title : 'Ctry/Rgn Sls Tax No.'
  @description : 'Country/Region of Sales Tax ID Number'
  VATRegistrationCountry : String(3);
  @title : 'Collective Number'
  PurchasingCollectiveNumber : String(10);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message_create;
  _PurchaseOrderItem : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type_create;
  _PurchaseOrderNote : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderNote_Type_create;
  _PurchaseOrderPartner : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderPartner_Type_create;
  _SupplierAddress : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderSupplierAddress_Type_create;
};

@title : 'Purchase Order (for update)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type_update {
  @title : 'Purchasing Doc. Type'
  @description : 'Purchasing Document Type'
  PurchaseOrderType : String(4);
  @title : 'Process Indicator'
  @description : 'Process Indicator for Purchase Order'
  PurchasingDocumentProcessCode : String(3);
  @title : 'Purchase Order Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  PurchaseOrderDate : Date;
  @title : 'Validity Per. Start'
  @description : 'Start of Validity Period'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  ValidityStartDate : Date;
  @title : 'Validity Period End'
  @description : 'End of Validity Period'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  ValidityEndDate : Date;
  @title : 'Language Key'
  Language : String(2);
  @title : 'Incomplete'
  @description : 'Purchase order not yet complete'
  PurchasingCompletenessStatus : Boolean;
  @title : 'Release State'
  PurgReleaseSequenceStatus : String(8);
  @title : 'Release indicator'
  @description : 'Release Indicator: Purchasing Document'
  ReleaseCode : String(1);
  @title : 'Release Strategy'
  PurchasingReleaseStrategy : String(2);
  @title : 'Reason for Canc.'
  @description : 'Reason for Cancellation'
  PurgReasonForDocCancellation : String(2);
  @title : 'Company Code'
  CompanyCode : String(4);
  @title : 'Purch. Organization'
  @description : 'Purchasing Organization'
  PurchasingOrganization : String(4);
  @title : 'Purchasing Group'
  PurchasingGroup : String(3);
  @title : 'Supplier'
  Supplier : String(10);
  @title : 'Address Number'
  SupplierAddressID : String(10);
  @title : 'Salesperson'
  @description : 'Responsible Salesperson at Supplier''s Office'
  SupplierRespSalesPersonName : String(30);
  @title : 'Supplier Phone'
  @description : 'Supplier''s Phone Number'
  SupplierPhoneNumber : String(16);
  @title : 'Goods Supplier'
  SupplyingSupplier : String(10);
  @title : 'Supplying Plant'
  @description : 'Supplying (issuing) plant in case of stock transport order'
  SupplyingPlant : String(4);
  @title : 'Invoicing Party'
  @description : 'Different Invoicing Party'
  InvoicingParty : String(10);
  @title : 'Customer'
  @description : 'Customer Number'
  Customer : String(10);
  @title : 'Outline agreement'
  @description : 'Number of principal purchase agreement'
  PurchaseContract : String(10);
  @title : 'Quotation'
  @description : 'Quotation Number'
  SupplierQuotationExternalID : String(10);
  @title : 'Quotation Date'
  @description : 'Quotation Submission Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  QuotationSubmissionDate : Date;
  @title : 'Subitem Interval'
  @description : 'Item Number Interval for Subitems'
  ItemNumberIntervalForSubItems : String(5);
  @title : 'Payment Terms'
  @description : 'Terms of Payment Key'
  PaymentTerms : String(4);
  @title : 'Days 1'
  @description : 'Cash Discount Days 1'
  CashDiscount1Days : String;
  @title : 'Days 2'
  @description : 'Cash Discount Days 2'
  CashDiscount2Days : String;
  @title : 'Days Net'
  @description : 'Net Payment Terms Period'
  NetPaymentDays : String;
  @title : 'CD Percentage 1'
  @description : 'Cash Discount Percentage 1'
  CashDiscount1Percent : String;
  @title : 'CD Percentage 2'
  @description : 'Cash Discount Percentage 2'
  CashDiscount2Percent : String;
  @title : 'Down Payment'
  @description : 'Down Payment Indicator'
  DownPaymentType : String(4);
  @title : 'Down Payment %'
  @description : 'Down Payment Percentage'
  DownPaymentPercentageOfTotAmt : String;
  @title : 'Down Payment Amount'
  @description : 'Down Payment Amount in Document Currency'
  DownPaymentAmount : String;
  @title : 'Due Date for DP'
  @description : 'Due Date for Down Payment'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  DownPaymentDueDate : Date;
  @title : 'Incoterms'
  @description : 'Incoterms (Part 1)'
  IncotermsClassification : String(3);
  @title : 'Incoterms (Part 2)'
  IncotermsTransferLocation : String(28);
  @title : 'Incoterms Version'
  IncotermsVersion : String(4);
  @title : 'Incoterms Location 1'
  IncotermsLocation1 : String(70);
  @title : 'Incoterms Location 2'
  IncotermsLocation2 : String(70);
  @title : 'Intrastat Relevance'
  @description : 'Relevant for Intrastat Reporting'
  IsIntrastatReportingRelevant : Boolean;
  @title : 'Intrastat Exclusion'
  @description : 'Exclude from Intrastat Reporting'
  IsIntrastatReportingExcluded : Boolean;
  @title : 'Your Reference'
  CorrespncExternalReference : String(12);
  @title : 'Our Reference'
  CorrespncInternalReference : String(12);
  @title : 'Doc. Condition No.'
  @description : 'Number of the Document Condition'
  PricingDocument : String(10);
  @title : 'Procedure'
  @description : 'Procedure (Pricing, Output Control, Acct. Det., Costing,...)'
  PricingProcedure : String(6);
  @title : 'Currency'
  @description : 'Currency Key'
  DocumentCurrency : String(3);
  @title : 'Exchange Rate'
  ExchangeRate : String;
  @title : 'Fixed Exchange Rate'
  @description : 'Indicator for Fixed Exchange Rate'
  ExchangeRateIsFixed : Boolean;
  @title : 'Reporting C/R'
  @description : 'Country/Region for Tax Report'
  TaxReturnCountry : String(3);
  @title : 'Ctry/Rgn Sls Tax No.'
  @description : 'Country/Region of Sales Tax ID Number'
  VATRegistrationCountry : String(3);
  @title : 'Collective Number'
  PurchasingCollectiveNumber : String(10);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message_update;
};

@title : 'Invoicing Plan Item'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POInvoicingPlanItem_Type {
  @title : 'Purchase Order'
  @description : 'Purchase Order Number'
  PurchaseOrder : String(10);
  @title : 'Purchase Order Item'
  @description : 'Item Number of Purchase Order'
  PurchaseOrderItem : String(5);
  @title : 'Item'
  @description : 'Item for billing plan/invoice plan/payment cards'
  InvoicingPlanItem : String(6);
  @title : 'Bill. Plan No.'
  @description : 'Billing/Invoicing Plan Number'
  InvoicingPlan : String(10);
  @title : 'Settlement Start Date'
  @description : 'Settlement Start Date of Billing/Invoicing Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  InvoicingPlanSettlementFromDte : Date;
  @title : 'Settlement End Date'
  @description : 'Settlement End Date of Billing/Invoicing Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  InvoicingPlanSettlementToDte : Date;
  @title : 'Billing Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  InvoicingPlanInvoicingDate : Date;
  @title : 'Billing Value'
  @description : 'Value to be billed/calc. on date in billing/invoice plan'
  InvoicingPlanAmount : String;
  @title : 'Currency'
  @description : 'Currency Key'
  TransactionCurrency : String(3);
  @title : 'Purch. Organization'
  @description : 'Purchasing Organization'
  PurchasingOrganization : String(4);
  @title : 'Purchasing Group'
  PurchasingGroup : String(3);
  @title : 'Purchasing Doc. Type'
  @description : 'Purchasing Document Type'
  PurchaseOrderType : String(4);
  @title : 'Plant'
  Plant : String(4);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message;
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;
  _PurchaseOrderInvoicingPlan : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderInvoicingPlan_Type;
  _PurchaseOrderItem : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type;
};

@title : 'Invoicing Plan Item (for create)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POInvoicingPlanItem_Type_create {
  @title : 'Purchase Order'
  @description : 'Purchase Order Number'
  @mandatory : true
  PurchaseOrder : String(10);
  @title : 'Purchase Order Item'
  @description : 'Item Number of Purchase Order'
  @mandatory : true
  PurchaseOrderItem : String(5);
  @title : 'Item'
  @description : 'Item for billing plan/invoice plan/payment cards'
  @mandatory : true
  InvoicingPlanItem : String(6);
  @title : 'Bill. Plan No.'
  @description : 'Billing/Invoicing Plan Number'
  @mandatory : true
  InvoicingPlan : String(10);
  @title : 'Settlement Start Date'
  @description : 'Settlement Start Date of Billing/Invoicing Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  InvoicingPlanSettlementFromDte : Date;
  @title : 'Settlement End Date'
  @description : 'Settlement End Date of Billing/Invoicing Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  InvoicingPlanSettlementToDte : Date;
  @title : 'Billing Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  InvoicingPlanInvoicingDate : Date;
  @title : 'Billing Value'
  @description : 'Value to be billed/calc. on date in billing/invoice plan'
  InvoicingPlanAmount : String;
  @title : 'Currency'
  @description : 'Currency Key'
  TransactionCurrency : String(3);
  @title : 'Purch. Organization'
  @description : 'Purchasing Organization'
  PurchasingOrganization : String(4);
  @title : 'Purchasing Group'
  PurchasingGroup : String(3);
  @title : 'Purchasing Doc. Type'
  @description : 'Purchasing Document Type'
  PurchaseOrderType : String(4);
  @title : 'Plant'
  Plant : String(4);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message_create;
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type_create;
  _PurchaseOrderInvoicingPlan : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderInvoicingPlan_Type_create;
  _PurchaseOrderItem : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type_create;
};

@title : 'Invoicing Plan Item (for update)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POInvoicingPlanItem_Type_update {
  @title : 'Settlement Start Date'
  @description : 'Settlement Start Date of Billing/Invoicing Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  InvoicingPlanSettlementFromDte : Date;
  @title : 'Settlement End Date'
  @description : 'Settlement End Date of Billing/Invoicing Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  InvoicingPlanSettlementToDte : Date;
  @title : 'Billing Date'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  InvoicingPlanInvoicingDate : Date;
  @title : 'Billing Value'
  @description : 'Value to be billed/calc. on date in billing/invoice plan'
  InvoicingPlanAmount : String;
  @title : 'Currency'
  @description : 'Currency Key'
  TransactionCurrency : String(3);
  @title : 'Purch. Organization'
  @description : 'Purchasing Organization'
  PurchasingOrganization : String(4);
  @title : 'Purchasing Group'
  PurchasingGroup : String(3);
  @title : 'Purchasing Doc. Type'
  @description : 'Purchasing Document Type'
  PurchaseOrderType : String(4);
  @title : 'Plant'
  Plant : String(4);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message_update;
};

@title : 'Purchase Order Item'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type {
  @title : 'Purchase Order'
  @description : 'Purchase Order Number'
  PurchaseOrder : String(10);
  @title : 'Purchase Order Item'
  @description : 'Item Number of Purchase Order'
  PurchaseOrderItem : String(5);
  @title : 'Purch. Doc. Category'
  @description : 'Purchasing Document Category'
  PurchaseOrderCategory : String(1);
  @title : 'Currency'
  @description : 'Currency Key'
  DocumentCurrency : String(3);
  @title : 'Deletion Indicator'
  @description : 'Deletion Indicator in Purchasing Document'
  PurchasingDocumentDeletionCode : String(1);
  @title : 'Material Group'
  MaterialGroup : String(9);
  @title : 'Material'
  @description : 'Material Number'
  Material : String(40);
  @title : 'Material Type'
  MaterialType : String(4);
  @title : 'Supplier Mat. No.'
  @description : 'Material Number Used by Supplier'
  SupplierMaterialNumber : String(35);
  @title : 'Supplier Subrange'
  SupplierSubrange : String(6);
  @title : 'Mfr Part Number'
  @description : 'Manufacturer Part Number'
  ManufacturerPartNmbr : String(40);
  @title : 'Manufacturer'
  @description : 'Number of a Manufacturer'
  Manufacturer : String(10);
  @title : 'Material'
  @description : 'Material number'
  ManufacturerMaterial : String(40);
  @title : 'Short Text'
  PurchaseOrderItemText : String(40);
  @title : 'Product Type Group'
  ProductTypeCode : String(2);
  @title : 'Company Code'
  CompanyCode : String(4);
  @title : 'Plant'
  Plant : String(4);
  @title : 'Address'
  @description : 'Manual address number in purchasing document item'
  ManualDeliveryAddressID : String(10);
  @title : 'Address'
  @description : 'Number of delivery address'
  ReferenceDeliveryAddressID : String(10);
  @title : 'Customer'
  Customer : String(10);
  @title : 'Supplier'
  @description : 'Supplier to be Supplied/Who is to Receive Delivery'
  Subcontractor : String(10);
  @title : 'SC Supplier'
  @description : 'Subcontracting Supplier'
  SupplierIsSubcontractor : Boolean;
  @title : 'Cross-plant CM'
  @description : 'Cross-Plant Configurable Material'
  CrossPlantConfigurableProduct : String(40);
  @title : 'Material Category'
  ArticleCategory : String(2);
  @title : 'Kanban Indicator'
  PlndOrderReplnmtElmntType : String(1);
  @title : 'Points Unit'
  ProductPurchasePointsQtyUnit : String(3);
  @title : 'Points'
  @description : 'Number of Points'
  ProductPurchasePointsQty : String;
  @title : 'Storage Location'
  StorageLocation : String(4);
  @title : 'Order Unit'
  @description : 'Purchase Order Unit of Measure'
  PurchaseOrderQuantityUnit : String(3);
  @title : 'Equal To'
  @description : 'Numerator for Conversion of Order Unit to Base Unit'
  OrderItemQtyToBaseQtyNmrtr : String;
  @title : 'Denominator'
  @description : 'Denominator for Conversion of Order Unit to Base Unit'
  OrderItemQtyToBaseQtyDnmntr : String;
  @title : 'Price Unit'
  NetPriceQuantity : String;
  @title : 'Delivery Completed'
  @description : '"Delivery Completed" Indicator'
  IsCompletelyDelivered : Boolean;
  @title : 'Final Invoice'
  @description : 'Final Invoice Indicator'
  IsFinallyInvoiced : Boolean;
  @title : 'Goods Receipt'
  @description : 'Goods Receipt Indicator'
  GoodsReceiptIsExpected : Boolean;
  @title : 'Invoice Receipt'
  @description : 'Invoice Receipt Indicator'
  InvoiceIsExpected : Boolean;
  @title : 'Acknowledgment Reqd.'
  @description : 'Order Acknowledgment Requirement'
  IsOrderAcknRqd : Boolean;
  @title : 'GR-Based Inv. Verif.'
  @description : 'Indicator: GR-Based Invoice Verification'
  InvoiceIsGoodsReceiptBased : Boolean;
  @title : 'Outline agreement'
  @description : 'Number of principal purchase agreement'
  PurchaseContract : String(10);
  @title : 'Agreement Item'
  @description : 'Item Number of Principal Purchase Agreement'
  PurchaseContractItem : String(5);
  @title : 'Purchase Requisition'
  @description : 'Purchase Requisition Number'
  PurchaseRequisition : String(10);
  @title : 'Item of requisition'
  @description : 'Item number of purchase requisition'
  PurchaseRequisitionItem : String(5);
  @title : 'Req. Tracking Number'
  @description : 'Requirement Tracking Number'
  RequirementTracking : String(10);
  @title : 'RFQ'
  @description : 'RFQ Number'
  SupplierQuotation : String(10);
  @title : 'Item'
  @description : 'Item Number of RFQ'
  SupplierQuotationItem : String(5);
  @title : 'Eval. Receipt Sett.'
  @description : 'Evaluated Receipt Settlement (ERS)'
  EvaldRcptSettlmtIsAllowed : Boolean;
  @title : 'Unltd Overdelivery'
  @description : 'Unlimited Overdelivery Allowed'
  UnlimitedOverdeliveryIsAllowed : Boolean;
  @title : 'Overdeliv. Tolerance'
  @description : 'Overdelivery Tolerance'
  OverdelivTolrtdLmtRatioInPct : String;
  @title : 'Underdel. Tolerance'
  @description : 'Underdelivery Tolerance'
  UnderdelivTolrtdLmtRatioInPct : String;
  @title : 'Requisitioner'
  @description : 'Name of requisitioner/requester'
  RequisitionerName : String(12);
  @title : 'Planned Deliv. Time'
  @description : 'Planned Delivery Time in Days'
  PlannedDeliveryDurationInDays : String;
  @title : 'GR processing time'
  @description : 'Goods receipt processing time in days'
  GoodsReceiptDurationInDays : String;
  @title : 'Partial Deliv./Item'
  @description : 'Partial Delivery at Item Level (Stock Transfer)'
  PartialDeliveryIsAllowed : String(1);
  @title : 'Consumption'
  @description : 'Consumption posting'
  ConsumptionPosting : String(1);
  @title : 'Service Performer'
  ServicePerformer : String(10);
  @title : 'Package number'
  ServicePackage : String(10);
  @title : 'Base Unit of Measure'
  BaseUnit : String(3);
  @title : 'Item Category'
  @description : 'Item category in purchasing document'
  PurchaseOrderItemCategory : String(1);
  @title : 'Profit Center'
  ProfitCenter : String(10);
  @title : 'Order Price Unit'
  @description : 'Order Price Unit (Purchasing)'
  OrderPriceUnit : String(3);
  @title : 'Volume Unit'
  ItemVolumeUnit : String(3);
  @title : 'Unit of Weight'
  ItemWeightUnit : String(3);
  @title : 'Distrib. Indicator'
  @description : 'Distribution Indicator for Multiple Account Assignment'
  MultipleAcctAssgmtDistribution : String(1);
  @title : 'Partial invoice'
  @description : 'Partial invoice indicator'
  PartialInvoiceDistribution : String(1);
  @title : 'Pricing Date Control'
  @description : 'Price Determination (Pricing) Date Control'
  PricingDateControl : String(1);
  @title : 'Statistical'
  @description : 'Item is statistical'
  IsStatisticalItem : Boolean;
  @title : 'Higher-Level Item'
  @description : 'Higher-Level Item in Purchasing Documents'
  PurchasingParentItem : String(5);
  @title : 'Latest GR Date'
  @description : 'Latest Possible Goods Receipt'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  GoodsReceiptLatestCreationDate : Date;
  @title : 'Returns Item'
  IsReturnsItem : Boolean;
  @title : 'Reason for Ordering'
  PurchasingOrderReason : String(3);
  @title : 'Incoterms'
  @description : 'Incoterms (Part 1)'
  IncotermsClassification : String(3);
  @title : 'Incoterms (Part 2)'
  IncotermsTransferLocation : String(28);
  @title : 'Incoterms Location 1'
  IncotermsLocation1 : String(70);
  @title : 'Incoterms Location 2'
  IncotermsLocation2 : String(70);
  @title : 'Prior Supplier'
  PriorSupplier : String(10);
  @title : 'EAN/UPC'
  @description : 'International Article Number (EAN/UPC)'
  InternationalArticleNumber : String(18);
  @title : 'Intrastat Srvc. Code'
  @description : 'Intrastat Service Code'
  IntrastatServiceCode : String(30);
  @title : 'Commodity Code'
  CommodityCode : String(30);
  @title : 'Material Freight Grp'
  @description : 'Material Freight Group'
  MaterialFreightGroup : String(8);
  @title : 'Qual.f.FreeGoodsDis.'
  @description : 'Material qualifies for discount in kind'
  DiscountInKindEligibility : String(1);
  @title : 'Shipping block'
  @description : 'Item blocked for SD delivery'
  PurgItemIsBlockedForDelivery : Boolean;
  @title : 'Confirmation Control'
  @description : 'Confirmation Control Key'
  SupplierConfirmationControlKey : String(4);
  @title : 'Order Acknowledgment'
  @description : 'Order Acknowledgment Number'
  PurgDocOrderAcknNumber : String(20);
  @title : 'Print Price'
  @description : 'Price Printout'
  PriceIsToBePrinted : Boolean;
  @title : 'Acct Assignment Cat.'
  @description : 'Account Assignment Category'
  AccountAssignmentCategory : String(1);
  @title : 'Purchasing info rec.'
  @description : 'Number of purchasing info record'
  PurchasingInfoRecord : String(10);
  @title : 'Net Order Value'
  @description : 'Net Order Value in PO Currency'
  NetAmount : String;
  @title : 'Gross order value'
  @description : 'Gross order value in PO currency'
  GrossAmount : String;
  @title : 'Effective value'
  @description : 'Effective value of item'
  EffectiveAmount : String;
  @title : 'Subtotal 1'
  @description : 'Subtotal 1 from Pricing Procedure for Price Element'
  Subtotal1Amount : String;
  @title : 'Subtotal 2'
  @description : 'Subtotal 2 from Pricing Procedure for Price Element'
  Subtotal2Amount : String;
  @title : 'Subtotal 3'
  @description : 'Subtotal 3 from Pricing Procedure for Price Element'
  Subtotal3Amount : String;
  @title : 'Subtotal 4'
  @description : 'Subtotal 4 from Pricing Procedure for Price Element'
  Subtotal4Amount : String;
  @title : 'Subtotal 5'
  @description : 'Subtotal 5 from Pricing Procedure for Price Element'
  Subtotal5Amount : String;
  @title : 'Subtotal 6'
  @description : 'Subtotal 6 from Pricing Procedure for Price Element'
  Subtotal6Amount : String;
  @title : 'Order Quantity'
  @description : 'Purchase Order Quantity'
  OrderQuantity : String;
  @title : 'Net Order Price'
  @description : 'Net Price in Purchasing Document (in Document Currency)'
  NetPriceAmount : String;
  @title : 'Volume'
  ItemVolume : String;
  @title : 'Gross Weight'
  ItemGrossWeight : String;
  @title : 'Net Weight'
  ItemNetWeight : String;
  @title : 'Quantity Conversion'
  @description : 'Numerator for Conversion of Order Price Unit into Order Unit'
  OrderPriceUnitToOrderUnitNmrtr : String;
  @title : 'Quantity Conversion'
  @description : 'Denominator for Conv. of Order Price Unit into Order Unit'
  OrdPriceUnitToOrderUnitDnmntr : String;
  @title : 'GR Non-Valuated'
  @description : 'Goods Receipt, Non-Valuated'
  GoodsReceiptIsNonValuated : Boolean;
  @title : 'Origin Acceptance'
  @description : 'Acceptance At Origin'
  IsToBeAcceptedAtOrigin : Boolean;
  @title : 'Tax Code'
  @description : 'Tax on sales/purchases code'
  TaxCode : String(2);
  @title : 'Tax Jurisdiction'
  TaxJurisdiction : String(15);
  @title : 'Tax Ctry/Reg.'
  @description : 'Tax Reporting Country/Region'
  TaxCountry : String(3);
  @title : 'Tax Date'
  @description : 'Date for Determining Tax Rates'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  TaxDeterminationDate : Date;
  @title : 'Shipping Instr.'
  @description : 'Shipping Instructions'
  ShippingInstruction : String(2);
  @title : 'Non-deductible'
  @description : 'Non-deductible input tax'
  NonDeductibleInputTaxAmount : String;
  @title : 'Stock Type'
  StockType : String(1);
  @title : 'Valuation Type'
  ValuationType : String(10);
  @title : 'Valuation Category'
  ValuationCategory : String(1);
  @title : 'Rejection Indicator'
  ItemIsRejectedBySupplier : Boolean;
  @title : 'Price Date'
  @description : 'Date of Price Determination'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  PurgDocPriceDate : Date;
  @title : 'Info Record Update'
  @description : 'Indicator: Update Info Record'
  PurchasingInfoRecordUpdateCode : String(1);
  @title : 'Special Stock'
  @description : 'Special Stock Indicator'
  InventorySpecialStockType : String(1);
  @title : 'Del. Type f. Returns'
  @description : 'Delivery Type for Returns to Supplier'
  DeliveryDocumentType : String(4);
  @title : 'Issuing Storage Loc.'
  @description : 'Issuing Storage Location for Stock Transport Order'
  IssuingStorageLocation : String(4);
  @title : 'Allocation Table'
  AllocationTable : String(10);
  @title : 'Item'
  @description : 'Allocation Table Item'
  AllocationTableItem : String(5);
  @title : 'Retail Promotion'
  RetailPromotion : String(10);
  @title : 'Hierarchy Number'
  PurgConfigurableItemNumber : String(40);
  @title : 'Sub-items'
  @description : 'Subitems Exist'
  PurgDocAggrgdSubitemCategory : String(1);
  @title : 'External Sort No.'
  @description : 'External Sort Number'
  PurgExternalSortNumber : String(5);
  @title : 'Batch'
  @description : 'Batch Number'
  Batch : String(10);
  @title : 'Free of Charge'
  @description : 'Free Item'
  PurchasingItemIsFreeOfCharge : Boolean;
  @title : 'Down Payment'
  @description : 'Down Payment Indicator'
  DownPaymentType : String(4);
  @title : 'Down Payment %'
  @description : 'Down Payment Percentage'
  DownPaymentPercentageOfTotAmt : String;
  @title : 'Down Payment Amount'
  @description : 'Down Payment Amount in Document Currency'
  DownPaymentAmount : String;
  @title : 'Due Date for DP'
  @description : 'Due Date for Down Payment'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  DownPaymentDueDate : Date;
  @title : 'Expected Value'
  @description : 'Expected Value of Overall Limit'
  ExpectedOverallLimitAmount : String;
  @title : 'Overall Limit'
  OverallLimitAmount : String;
  @title : 'Contract For Limit'
  @description : 'Purchase Contract for Enhanced Limit'
  PurContractForOverallLimit : String(10);
  @title : 'PurCon Itm for Limit'
  @description : 'Purchase Contract Reference Item for Enhanced Limit Item'
  PurContractItemForOverallLimit : String(5);
  @title : 'Supplier Check Sts'
  @description : 'Product Compliance Supplier Check Status (Item)'
  PurgProdCmplncSupplierStatus : String(1);
  @title : 'Prod. Marktablty Sts'
  @description : 'Product Marketability Status (Item)'
  PurgProductMarketabilityStatus : String(1);
  @title : 'Sfty Data Sheet Sts'
  @description : 'Safety Data Sheet Status (Item)'
  PurgSafetyDataSheetStatus : String(1);
  @title : 'Dangerous Goods Sts'
  @description : 'Dangerous Goods Status (Item)'
  PurgProdCmplncDngrsGoodsStatus : String(1);
  @title : 'Material Origin'
  @description : 'Origin of the material'
  BR_MaterialOrigin : String(1);
  @title : 'Material Usage'
  @description : 'Usage of the material'
  BR_MaterialUsage : String(1);
  @title : 'Matl. CFOP Category'
  @description : 'Material CFOP Category'
  BR_CFOPCategory : String(2);
  @title : 'NCM Code'
  @description : 'Brazilian NCM Code'
  BR_NCM : String(16);
  @title : 'HSN/SAC Code'
  @description : 'HSN or SAC Code'
  ConsumptionTaxCtrlCode : String(16);
  @title : 'In-House Production'
  BR_IsProducedInHouse : Boolean;
  @title : 'Season Year'
  ProductSeasonYear : String(4);
  @title : 'Season'
  ProductSeason : String(10);
  @title : 'Collection'
  @description : 'Fashion Collection'
  ProductCollection : String(10);
  @title : 'Theme'
  @description : 'Fashion Theme'
  ProductTheme : String(10);
  @title : 'Season Comp.Ind'
  @description : 'Season Completeness Indicator'
  SeasonCompletenessStatus : String(1);
  @title : 'PSST Grouping Rule'
  ShippingGroupRule : String(4);
  @title : 'PSST Group'
  ShippingGroupNumber : String(10);
  @title : 'Characteristic 1'
  @description : 'Characteristic Value 1'
  ProductCharacteristic1 : String(18);
  @title : 'Characteristic 2'
  @description : 'Characteristic Value 2'
  ProductCharacteristic2 : String(18);
  @title : 'Characteristic 3'
  @description : 'Characteristic Value 3'
  ProductCharacteristic3 : String(18);
  @title : 'Subitem Category'
  @description : 'Subitem Category, Purchasing Document'
  PurgDocSubitemCategory : String(1);
  @title : 'Diversion Status'
  @description : 'Status of Diversion process'
  DiversionStatus : String(1);
  @title : 'Reference Document'
  @description : 'Reference Document number for PO Traceability'
  ReferenceDocumentNumber : String(10);
  @title : 'Reference Item'
  @description : 'Reference Item number for PO Traceability'
  ReferenceDocumentItem : String(6);
  @title : 'Reference Action'
  @description : 'Action for Traceability in  PO'
  PurchaseOrderReferenceType : String(1);
  @title : 'Reference Schedule Line Item number for PO Traceability'
  RefDocSchdLnNmbrForTrcblyInPO : String(4);
  @title : 'VAS Relevant'
  ItemHasValueAddedService : Boolean;
  @title : 'Item'
  @description : 'Item Number of Purchasing Document'
  ValAddedSrvcParentItmNumber : String(5);
  @title : 'Stock Segment'
  StockSegment : String(40);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message;
  _DeliveryAddress : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurOrderItemDeliveryAddress_Type;
  _POItemValueAddedService : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POItemValueAddedService_Type;
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type;
  _PurchaseOrderInvoicingPlan : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderInvoicingPlan_Type;
  _PurchaseOrderItemNote : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItemNote_Type;
  _PurchaseOrderItemReturn : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItemReturn_Type;
  _PurchaseOrderScheduleLineTP : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderScheduleLine_Type;
  _PurOrdAccountAssignment : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderAccountAssignment_Type;
  _PurOrdPricingElement : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurOrderItemPricingElement_Type;
};

@title : 'Purchase Order Item (for create)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type_create {
  @title : 'Purchase Order'
  @description : 'Purchase Order Number'
  @mandatory : true
  PurchaseOrder : String(10);
  @title : 'Purchase Order Item'
  @description : 'Item Number of Purchase Order'
  @mandatory : true
  PurchaseOrderItem : String(5);
  @title : 'Purch. Doc. Category'
  @description : 'Purchasing Document Category'
  PurchaseOrderCategory : String(1);
  @title : 'Currency'
  @description : 'Currency Key'
  DocumentCurrency : String(3);
  @title : 'Material Group'
  MaterialGroup : String(9);
  @title : 'Material'
  @description : 'Material Number'
  Material : String(40);
  @title : 'Material Type'
  MaterialType : String(4);
  @title : 'Supplier Mat. No.'
  @description : 'Material Number Used by Supplier'
  SupplierMaterialNumber : String(35);
  @title : 'Supplier Subrange'
  SupplierSubrange : String(6);
  @title : 'Mfr Part Number'
  @description : 'Manufacturer Part Number'
  ManufacturerPartNmbr : String(40);
  @title : 'Manufacturer'
  @description : 'Number of a Manufacturer'
  Manufacturer : String(10);
  @title : 'Material'
  @description : 'Material number'
  ManufacturerMaterial : String(40);
  @title : 'Short Text'
  PurchaseOrderItemText : String(40);
  @title : 'Product Type Group'
  ProductTypeCode : String(2);
  @title : 'Company Code'
  CompanyCode : String(4);
  @title : 'Plant'
  @mandatory : true
  Plant : String(4);
  @title : 'Address'
  @description : 'Number of delivery address'
  ReferenceDeliveryAddressID : String(10);
  @title : 'Customer'
  Customer : String(10);
  @title : 'Supplier'
  @description : 'Supplier to be Supplied/Who is to Receive Delivery'
  Subcontractor : String(10);
  @title : 'SC Supplier'
  @description : 'Subcontracting Supplier'
  SupplierIsSubcontractor : Boolean;
  @title : 'Cross-plant CM'
  @description : 'Cross-Plant Configurable Material'
  CrossPlantConfigurableProduct : String(40);
  @title : 'Material Category'
  ArticleCategory : String(2);
  @title : 'Kanban Indicator'
  PlndOrderReplnmtElmntType : String(1);
  @title : 'Points Unit'
  ProductPurchasePointsQtyUnit : String(3);
  @title : 'Points'
  @description : 'Number of Points'
  ProductPurchasePointsQty : String;
  @title : 'Storage Location'
  StorageLocation : String(4);
  @title : 'Order Unit'
  @description : 'Purchase Order Unit of Measure'
  PurchaseOrderQuantityUnit : String(3);
  @title : 'Equal To'
  @description : 'Numerator for Conversion of Order Unit to Base Unit'
  OrderItemQtyToBaseQtyNmrtr : String;
  @title : 'Denominator'
  @description : 'Denominator for Conversion of Order Unit to Base Unit'
  OrderItemQtyToBaseQtyDnmntr : String;
  @title : 'Price Unit'
  NetPriceQuantity : String;
  @title : 'Delivery Completed'
  @description : '"Delivery Completed" Indicator'
  IsCompletelyDelivered : Boolean;
  @title : 'Final Invoice'
  @description : 'Final Invoice Indicator'
  IsFinallyInvoiced : Boolean;
  @title : 'Goods Receipt'
  @description : 'Goods Receipt Indicator'
  GoodsReceiptIsExpected : Boolean;
  @title : 'Invoice Receipt'
  @description : 'Invoice Receipt Indicator'
  InvoiceIsExpected : Boolean;
  @title : 'Acknowledgment Reqd.'
  @description : 'Order Acknowledgment Requirement'
  IsOrderAcknRqd : Boolean;
  @title : 'GR-Based Inv. Verif.'
  @description : 'Indicator: GR-Based Invoice Verification'
  InvoiceIsGoodsReceiptBased : Boolean;
  @title : 'Outline agreement'
  @description : 'Number of principal purchase agreement'
  PurchaseContract : String(10);
  @title : 'Agreement Item'
  @description : 'Item Number of Principal Purchase Agreement'
  PurchaseContractItem : String(5);
  @title : 'Purchase Requisition'
  @description : 'Purchase Requisition Number'
  PurchaseRequisition : String(10);
  @title : 'Item of requisition'
  @description : 'Item number of purchase requisition'
  PurchaseRequisitionItem : String(5);
  @title : 'Req. Tracking Number'
  @description : 'Requirement Tracking Number'
  RequirementTracking : String(10);
  @title : 'RFQ'
  @description : 'RFQ Number'
  SupplierQuotation : String(10);
  @title : 'Item'
  @description : 'Item Number of RFQ'
  SupplierQuotationItem : String(5);
  @title : 'Eval. Receipt Sett.'
  @description : 'Evaluated Receipt Settlement (ERS)'
  EvaldRcptSettlmtIsAllowed : Boolean;
  @title : 'Unltd Overdelivery'
  @description : 'Unlimited Overdelivery Allowed'
  UnlimitedOverdeliveryIsAllowed : Boolean;
  @title : 'Overdeliv. Tolerance'
  @description : 'Overdelivery Tolerance'
  OverdelivTolrtdLmtRatioInPct : String;
  @title : 'Underdel. Tolerance'
  @description : 'Underdelivery Tolerance'
  UnderdelivTolrtdLmtRatioInPct : String;
  @title : 'Requisitioner'
  @description : 'Name of requisitioner/requester'
  RequisitionerName : String(12);
  @title : 'Planned Deliv. Time'
  @description : 'Planned Delivery Time in Days'
  PlannedDeliveryDurationInDays : String;
  @title : 'GR processing time'
  @description : 'Goods receipt processing time in days'
  GoodsReceiptDurationInDays : String;
  @title : 'Partial Deliv./Item'
  @description : 'Partial Delivery at Item Level (Stock Transfer)'
  PartialDeliveryIsAllowed : String(1);
  @title : 'Consumption'
  @description : 'Consumption posting'
  ConsumptionPosting : String(1);
  @title : 'Service Performer'
  ServicePerformer : String(10);
  @title : 'Package number'
  ServicePackage : String(10);
  @title : 'Base Unit of Measure'
  BaseUnit : String(3);
  @title : 'Item Category'
  @description : 'Item category in purchasing document'
  PurchaseOrderItemCategory : String(1);
  @title : 'Profit Center'
  ProfitCenter : String(10);
  @title : 'Order Price Unit'
  @description : 'Order Price Unit (Purchasing)'
  OrderPriceUnit : String(3);
  @title : 'Volume Unit'
  ItemVolumeUnit : String(3);
  @title : 'Unit of Weight'
  ItemWeightUnit : String(3);
  @title : 'Distrib. Indicator'
  @description : 'Distribution Indicator for Multiple Account Assignment'
  MultipleAcctAssgmtDistribution : String(1);
  @title : 'Partial invoice'
  @description : 'Partial invoice indicator'
  PartialInvoiceDistribution : String(1);
  @title : 'Pricing Date Control'
  @description : 'Price Determination (Pricing) Date Control'
  PricingDateControl : String(1);
  @title : 'Statistical'
  @description : 'Item is statistical'
  IsStatisticalItem : Boolean;
  @title : 'Higher-Level Item'
  @description : 'Higher-Level Item in Purchasing Documents'
  PurchasingParentItem : String(5);
  @title : 'Latest GR Date'
  @description : 'Latest Possible Goods Receipt'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  GoodsReceiptLatestCreationDate : Date;
  @title : 'Returns Item'
  IsReturnsItem : Boolean;
  @title : 'Reason for Ordering'
  PurchasingOrderReason : String(3);
  @title : 'Incoterms'
  @description : 'Incoterms (Part 1)'
  IncotermsClassification : String(3);
  @title : 'Incoterms (Part 2)'
  IncotermsTransferLocation : String(28);
  @title : 'Incoterms Location 1'
  IncotermsLocation1 : String(70);
  @title : 'Incoterms Location 2'
  IncotermsLocation2 : String(70);
  @title : 'Prior Supplier'
  PriorSupplier : String(10);
  @title : 'EAN/UPC'
  @description : 'International Article Number (EAN/UPC)'
  InternationalArticleNumber : String(18);
  @title : 'Intrastat Srvc. Code'
  @description : 'Intrastat Service Code'
  IntrastatServiceCode : String(30);
  @title : 'Commodity Code'
  CommodityCode : String(30);
  @title : 'Material Freight Grp'
  @description : 'Material Freight Group'
  MaterialFreightGroup : String(8);
  @title : 'Qual.f.FreeGoodsDis.'
  @description : 'Material qualifies for discount in kind'
  DiscountInKindEligibility : String(1);
  @title : 'Shipping block'
  @description : 'Item blocked for SD delivery'
  PurgItemIsBlockedForDelivery : Boolean;
  @title : 'Confirmation Control'
  @description : 'Confirmation Control Key'
  SupplierConfirmationControlKey : String(4);
  @title : 'Order Acknowledgment'
  @description : 'Order Acknowledgment Number'
  PurgDocOrderAcknNumber : String(20);
  @title : 'Print Price'
  @description : 'Price Printout'
  PriceIsToBePrinted : Boolean;
  @title : 'Acct Assignment Cat.'
  @description : 'Account Assignment Category'
  AccountAssignmentCategory : String(1);
  @title : 'Purchasing info rec.'
  @description : 'Number of purchasing info record'
  PurchasingInfoRecord : String(10);
  @title : 'Net Order Value'
  @description : 'Net Order Value in PO Currency'
  NetAmount : String;
  @title : 'Gross order value'
  @description : 'Gross order value in PO currency'
  GrossAmount : String;
  @title : 'Effective value'
  @description : 'Effective value of item'
  EffectiveAmount : String;
  @title : 'Subtotal 1'
  @description : 'Subtotal 1 from Pricing Procedure for Price Element'
  Subtotal1Amount : String;
  @title : 'Subtotal 2'
  @description : 'Subtotal 2 from Pricing Procedure for Price Element'
  Subtotal2Amount : String;
  @title : 'Subtotal 3'
  @description : 'Subtotal 3 from Pricing Procedure for Price Element'
  Subtotal3Amount : String;
  @title : 'Subtotal 4'
  @description : 'Subtotal 4 from Pricing Procedure for Price Element'
  Subtotal4Amount : String;
  @title : 'Subtotal 5'
  @description : 'Subtotal 5 from Pricing Procedure for Price Element'
  Subtotal5Amount : String;
  @title : 'Subtotal 6'
  @description : 'Subtotal 6 from Pricing Procedure for Price Element'
  Subtotal6Amount : String;
  @title : 'Order Quantity'
  @description : 'Purchase Order Quantity'
  OrderQuantity : String;
  @title : 'Net Order Price'
  @description : 'Net Price in Purchasing Document (in Document Currency)'
  NetPriceAmount : String;
  @title : 'Volume'
  ItemVolume : String;
  @title : 'Gross Weight'
  ItemGrossWeight : String;
  @title : 'Net Weight'
  ItemNetWeight : String;
  @title : 'Quantity Conversion'
  @description : 'Numerator for Conversion of Order Price Unit into Order Unit'
  OrderPriceUnitToOrderUnitNmrtr : String;
  @title : 'Quantity Conversion'
  @description : 'Denominator for Conv. of Order Price Unit into Order Unit'
  OrdPriceUnitToOrderUnitDnmntr : String;
  @title : 'GR Non-Valuated'
  @description : 'Goods Receipt, Non-Valuated'
  GoodsReceiptIsNonValuated : Boolean;
  @title : 'Origin Acceptance'
  @description : 'Acceptance At Origin'
  IsToBeAcceptedAtOrigin : Boolean;
  @title : 'Tax Code'
  @description : 'Tax on sales/purchases code'
  TaxCode : String(2);
  @title : 'Tax Jurisdiction'
  TaxJurisdiction : String(15);
  @title : 'Tax Ctry/Reg.'
  @description : 'Tax Reporting Country/Region'
  TaxCountry : String(3);
  @title : 'Tax Date'
  @description : 'Date for Determining Tax Rates'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  TaxDeterminationDate : Date;
  @title : 'Shipping Instr.'
  @description : 'Shipping Instructions'
  ShippingInstruction : String(2);
  @title : 'Non-deductible'
  @description : 'Non-deductible input tax'
  NonDeductibleInputTaxAmount : String;
  @title : 'Stock Type'
  StockType : String(1);
  @title : 'Valuation Type'
  ValuationType : String(10);
  @title : 'Valuation Category'
  ValuationCategory : String(1);
  @title : 'Rejection Indicator'
  ItemIsRejectedBySupplier : Boolean;
  @title : 'Price Date'
  @description : 'Date of Price Determination'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  PurgDocPriceDate : Date;
  @title : 'Info Record Update'
  @description : 'Indicator: Update Info Record'
  PurchasingInfoRecordUpdateCode : String(1);
  @title : 'Special Stock'
  @description : 'Special Stock Indicator'
  InventorySpecialStockType : String(1);
  @title : 'Del. Type f. Returns'
  @description : 'Delivery Type for Returns to Supplier'
  DeliveryDocumentType : String(4);
  @title : 'Issuing Storage Loc.'
  @description : 'Issuing Storage Location for Stock Transport Order'
  IssuingStorageLocation : String(4);
  @title : 'Allocation Table'
  AllocationTable : String(10);
  @title : 'Item'
  @description : 'Allocation Table Item'
  AllocationTableItem : String(5);
  @title : 'Retail Promotion'
  RetailPromotion : String(10);
  @title : 'Hierarchy Number'
  PurgConfigurableItemNumber : String(40);
  @title : 'Sub-items'
  @description : 'Subitems Exist'
  PurgDocAggrgdSubitemCategory : String(1);
  @title : 'External Sort No.'
  @description : 'External Sort Number'
  PurgExternalSortNumber : String(5);
  @title : 'Batch'
  @description : 'Batch Number'
  Batch : String(10);
  @title : 'Free of Charge'
  @description : 'Free Item'
  PurchasingItemIsFreeOfCharge : Boolean;
  @title : 'Down Payment'
  @description : 'Down Payment Indicator'
  DownPaymentType : String(4);
  @title : 'Down Payment %'
  @description : 'Down Payment Percentage'
  DownPaymentPercentageOfTotAmt : String;
  @title : 'Down Payment Amount'
  @description : 'Down Payment Amount in Document Currency'
  DownPaymentAmount : String;
  @title : 'Due Date for DP'
  @description : 'Due Date for Down Payment'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  DownPaymentDueDate : Date;
  @title : 'Expected Value'
  @description : 'Expected Value of Overall Limit'
  ExpectedOverallLimitAmount : String;
  @title : 'Overall Limit'
  OverallLimitAmount : String;
  @title : 'Contract For Limit'
  @description : 'Purchase Contract for Enhanced Limit'
  PurContractForOverallLimit : String(10);
  @title : 'PurCon Itm for Limit'
  @description : 'Purchase Contract Reference Item for Enhanced Limit Item'
  PurContractItemForOverallLimit : String(5);
  @title : 'Material Origin'
  @description : 'Origin of the material'
  BR_MaterialOrigin : String(1);
  @title : 'Material Usage'
  @description : 'Usage of the material'
  BR_MaterialUsage : String(1);
  @title : 'Matl. CFOP Category'
  @description : 'Material CFOP Category'
  BR_CFOPCategory : String(2);
  @title : 'NCM Code'
  @description : 'Brazilian NCM Code'
  BR_NCM : String(16);
  @title : 'HSN/SAC Code'
  @description : 'HSN or SAC Code'
  ConsumptionTaxCtrlCode : String(16);
  @title : 'In-House Production'
  BR_IsProducedInHouse : Boolean;
  @title : 'Season Year'
  ProductSeasonYear : String(4);
  @title : 'Season'
  ProductSeason : String(10);
  @title : 'Collection'
  @description : 'Fashion Collection'
  ProductCollection : String(10);
  @title : 'Theme'
  @description : 'Fashion Theme'
  ProductTheme : String(10);
  @title : 'Season Comp.Ind'
  @description : 'Season Completeness Indicator'
  SeasonCompletenessStatus : String(1);
  @title : 'PSST Grouping Rule'
  ShippingGroupRule : String(4);
  @title : 'PSST Group'
  ShippingGroupNumber : String(10);
  @title : 'Characteristic 1'
  @description : 'Characteristic Value 1'
  ProductCharacteristic1 : String(18);
  @title : 'Characteristic 2'
  @description : 'Characteristic Value 2'
  ProductCharacteristic2 : String(18);
  @title : 'Characteristic 3'
  @description : 'Characteristic Value 3'
  ProductCharacteristic3 : String(18);
  @title : 'Subitem Category'
  @description : 'Subitem Category, Purchasing Document'
  PurgDocSubitemCategory : String(1);
  @title : 'Diversion Status'
  @description : 'Status of Diversion process'
  DiversionStatus : String(1);
  @title : 'Reference Document'
  @description : 'Reference Document number for PO Traceability'
  ReferenceDocumentNumber : String(10);
  @title : 'Reference Item'
  @description : 'Reference Item number for PO Traceability'
  ReferenceDocumentItem : String(6);
  @title : 'Reference Action'
  @description : 'Action for Traceability in  PO'
  PurchaseOrderReferenceType : String(1);
  @title : 'Reference Schedule Line Item number for PO Traceability'
  RefDocSchdLnNmbrForTrcblyInPO : String(4);
  @title : 'VAS Relevant'
  ItemHasValueAddedService : Boolean;
  @title : 'Item'
  @description : 'Item Number of Purchasing Document'
  ValAddedSrvcParentItmNumber : String(5);
  @title : 'Stock Segment'
  StockSegment : String(40);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message_create;
  _DeliveryAddress : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurOrderItemDeliveryAddress_Type_create;
  _POItemValueAddedService : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_POItemValueAddedService_Type_create;
  _PurchaseOrder : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrder_Type_create;
  _PurchaseOrderInvoicingPlan : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderInvoicingPlan_Type_create;
  _PurchaseOrderItemNote : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItemNote_Type_create;
  _PurchaseOrderItemReturn : Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItemReturn_Type_create;
  _PurchaseOrderScheduleLineTP : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderScheduleLine_Type_create;
  _PurOrdAccountAssignment : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderAccountAssignment_Type_create;
  _PurOrdPricingElement : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurOrderItemPricingElement_Type_create;
};

@title : 'Purchase Order Item (for update)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_PurchaseOrderItem_Type_update {
  @title : 'Purch. Doc. Category'
  @description : 'Purchasing Document Category'
  PurchaseOrderCategory : String(1);
  @title : 'Currency'
  @description : 'Currency Key'
  DocumentCurrency : String(3);
  @title : 'Material Group'
  MaterialGroup : String(9);
  @title : 'Material'
  @description : 'Material Number'
  Material : String(40);
  @title : 'Material Type'
  MaterialType : String(4);
  @title : 'Supplier Mat. No.'
  @description : 'Material Number Used by Supplier'
  SupplierMaterialNumber : String(35);
  @title : 'Supplier Subrange'
  SupplierSubrange : String(6);
  @title : 'Mfr Part Number'
  @description : 'Manufacturer Part Number'
  ManufacturerPartNmbr : String(40);
  @title : 'Manufacturer'
  @description : 'Number of a Manufacturer'
  Manufacturer : String(10);
  @title : 'Material'
  @description : 'Material number'
  ManufacturerMaterial : String(40);
  @title : 'Short Text'
  PurchaseOrderItemText : String(40);
  @title : 'Product Type Group'
  ProductTypeCode : String(2);
  @title : 'Company Code'
  CompanyCode : String(4);
  @title : 'Plant'
  Plant : String(4);
  @title : 'Address'
  @description : 'Number of delivery address'
  ReferenceDeliveryAddressID : String(10);
  @title : 'Customer'
  Customer : String(10);
  @title : 'Supplier'
  @description : 'Supplier to be Supplied/Who is to Receive Delivery'
  Subcontractor : String(10);
  @title : 'SC Supplier'
  @description : 'Subcontracting Supplier'
  SupplierIsSubcontractor : Boolean;
  @title : 'Cross-plant CM'
  @description : 'Cross-Plant Configurable Material'
  CrossPlantConfigurableProduct : String(40);
  @title : 'Material Category'
  ArticleCategory : String(2);
  @title : 'Kanban Indicator'
  PlndOrderReplnmtElmntType : String(1);
  @title : 'Points Unit'
  ProductPurchasePointsQtyUnit : String(3);
  @title : 'Points'
  @description : 'Number of Points'
  ProductPurchasePointsQty : String;
  @title : 'Storage Location'
  StorageLocation : String(4);
  @title : 'Order Unit'
  @description : 'Purchase Order Unit of Measure'
  PurchaseOrderQuantityUnit : String(3);
  @title : 'Equal To'
  @description : 'Numerator for Conversion of Order Unit to Base Unit'
  OrderItemQtyToBaseQtyNmrtr : String;
  @title : 'Denominator'
  @description : 'Denominator for Conversion of Order Unit to Base Unit'
  OrderItemQtyToBaseQtyDnmntr : String;
  @title : 'Price Unit'
  NetPriceQuantity : String;
  @title : 'Delivery Completed'
  @description : '"Delivery Completed" Indicator'
  IsCompletelyDelivered : Boolean;
  @title : 'Final Invoice'
  @description : 'Final Invoice Indicator'
  IsFinallyInvoiced : Boolean;
  @title : 'Goods Receipt'
  @description : 'Goods Receipt Indicator'
  GoodsReceiptIsExpected : Boolean;
  @title : 'Invoice Receipt'
  @description : 'Invoice Receipt Indicator'
  InvoiceIsExpected : Boolean;
  @title : 'Acknowledgment Reqd.'
  @description : 'Order Acknowledgment Requirement'
  IsOrderAcknRqd : Boolean;
  @title : 'GR-Based Inv. Verif.'
  @description : 'Indicator: GR-Based Invoice Verification'
  InvoiceIsGoodsReceiptBased : Boolean;
  @title : 'Outline agreement'
  @description : 'Number of principal purchase agreement'
  PurchaseContract : String(10);
  @title : 'Agreement Item'
  @description : 'Item Number of Principal Purchase Agreement'
  PurchaseContractItem : String(5);
  @title : 'Purchase Requisition'
  @description : 'Purchase Requisition Number'
  PurchaseRequisition : String(10);
  @title : 'Item of requisition'
  @description : 'Item number of purchase requisition'
  PurchaseRequisitionItem : String(5);
  @title : 'Req. Tracking Number'
  @description : 'Requirement Tracking Number'
  RequirementTracking : String(10);
  @title : 'RFQ'
  @description : 'RFQ Number'
  SupplierQuotation : String(10);
  @title : 'Item'
  @description : 'Item Number of RFQ'
  SupplierQuotationItem : String(5);
  @title : 'Eval. Receipt Sett.'
  @description : 'Evaluated Receipt Settlement (ERS)'
  EvaldRcptSettlmtIsAllowed : Boolean;
  @title : 'Unltd Overdelivery'
  @description : 'Unlimited Overdelivery Allowed'
  UnlimitedOverdeliveryIsAllowed : Boolean;
  @title : 'Overdeliv. Tolerance'
  @description : 'Overdelivery Tolerance'
  OverdelivTolrtdLmtRatioInPct : String;
  @title : 'Underdel. Tolerance'
  @description : 'Underdelivery Tolerance'
  UnderdelivTolrtdLmtRatioInPct : String;
  @title : 'Requisitioner'
  @description : 'Name of requisitioner/requester'
  RequisitionerName : String(12);
  @title : 'Planned Deliv. Time'
  @description : 'Planned Delivery Time in Days'
  PlannedDeliveryDurationInDays : String;
  @title : 'GR processing time'
  @description : 'Goods receipt processing time in days'
  GoodsReceiptDurationInDays : String;
  @title : 'Partial Deliv./Item'
  @description : 'Partial Delivery at Item Level (Stock Transfer)'
  PartialDeliveryIsAllowed : String(1);
  @title : 'Consumption'
  @description : 'Consumption posting'
  ConsumptionPosting : String(1);
  @title : 'Service Performer'
  ServicePerformer : String(10);
  @title : 'Package number'
  ServicePackage : String(10);
  @title : 'Base Unit of Measure'
  BaseUnit : String(3);
  @title : 'Item Category'
  @description : 'Item category in purchasing document'
  PurchaseOrderItemCategory : String(1);
  @title : 'Profit Center'
  ProfitCenter : String(10);
  @title : 'Order Price Unit'
  @description : 'Order Price Unit (Purchasing)'
  OrderPriceUnit : String(3);
  @title : 'Volume Unit'
  ItemVolumeUnit : String(3);
  @title : 'Unit of Weight'
  ItemWeightUnit : String(3);
  @title : 'Distrib. Indicator'
  @description : 'Distribution Indicator for Multiple Account Assignment'
  MultipleAcctAssgmtDistribution : String(1);
  @title : 'Partial invoice'
  @description : 'Partial invoice indicator'
  PartialInvoiceDistribution : String(1);
  @title : 'Pricing Date Control'
  @description : 'Price Determination (Pricing) Date Control'
  PricingDateControl : String(1);
  @title : 'Statistical'
  @description : 'Item is statistical'
  IsStatisticalItem : Boolean;
  @title : 'Higher-Level Item'
  @description : 'Higher-Level Item in Purchasing Documents'
  PurchasingParentItem : String(5);
  @title : 'Latest GR Date'
  @description : 'Latest Possible Goods Receipt'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  GoodsReceiptLatestCreationDate : Date;
  @title : 'Returns Item'
  IsReturnsItem : Boolean;
  @title : 'Reason for Ordering'
  PurchasingOrderReason : String(3);
  @title : 'Incoterms'
  @description : 'Incoterms (Part 1)'
  IncotermsClassification : String(3);
  @title : 'Incoterms (Part 2)'
  IncotermsTransferLocation : String(28);
  @title : 'Incoterms Location 1'
  IncotermsLocation1 : String(70);
  @title : 'Incoterms Location 2'
  IncotermsLocation2 : String(70);
  @title : 'Prior Supplier'
  PriorSupplier : String(10);
  @title : 'EAN/UPC'
  @description : 'International Article Number (EAN/UPC)'
  InternationalArticleNumber : String(18);
  @title : 'Intrastat Srvc. Code'
  @description : 'Intrastat Service Code'
  IntrastatServiceCode : String(30);
  @title : 'Commodity Code'
  CommodityCode : String(30);
  @title : 'Material Freight Grp'
  @description : 'Material Freight Group'
  MaterialFreightGroup : String(8);
  @title : 'Qual.f.FreeGoodsDis.'
  @description : 'Material qualifies for discount in kind'
  DiscountInKindEligibility : String(1);
  @title : 'Shipping block'
  @description : 'Item blocked for SD delivery'
  PurgItemIsBlockedForDelivery : Boolean;
  @title : 'Confirmation Control'
  @description : 'Confirmation Control Key'
  SupplierConfirmationControlKey : String(4);
  @title : 'Order Acknowledgment'
  @description : 'Order Acknowledgment Number'
  PurgDocOrderAcknNumber : String(20);
  @title : 'Print Price'
  @description : 'Price Printout'
  PriceIsToBePrinted : Boolean;
  @title : 'Acct Assignment Cat.'
  @description : 'Account Assignment Category'
  AccountAssignmentCategory : String(1);
  @title : 'Purchasing info rec.'
  @description : 'Number of purchasing info record'
  PurchasingInfoRecord : String(10);
  @title : 'Net Order Value'
  @description : 'Net Order Value in PO Currency'
  NetAmount : String;
  @title : 'Gross order value'
  @description : 'Gross order value in PO currency'
  GrossAmount : String;
  @title : 'Effective value'
  @description : 'Effective value of item'
  EffectiveAmount : String;
  @title : 'Subtotal 1'
  @description : 'Subtotal 1 from Pricing Procedure for Price Element'
  Subtotal1Amount : String;
  @title : 'Subtotal 2'
  @description : 'Subtotal 2 from Pricing Procedure for Price Element'
  Subtotal2Amount : String;
  @title : 'Subtotal 3'
  @description : 'Subtotal 3 from Pricing Procedure for Price Element'
  Subtotal3Amount : String;
  @title : 'Subtotal 4'
  @description : 'Subtotal 4 from Pricing Procedure for Price Element'
  Subtotal4Amount : String;
  @title : 'Subtotal 5'
  @description : 'Subtotal 5 from Pricing Procedure for Price Element'
  Subtotal5Amount : String;
  @title : 'Subtotal 6'
  @description : 'Subtotal 6 from Pricing Procedure for Price Element'
  Subtotal6Amount : String;
  @title : 'Order Quantity'
  @description : 'Purchase Order Quantity'
  OrderQuantity : String;
  @title : 'Net Order Price'
  @description : 'Net Price in Purchasing Document (in Document Currency)'
  NetPriceAmount : String;
  @title : 'Volume'
  ItemVolume : String;
  @title : 'Gross Weight'
  ItemGrossWeight : String;
  @title : 'Net Weight'
  ItemNetWeight : String;
  @title : 'Quantity Conversion'
  @description : 'Numerator for Conversion of Order Price Unit into Order Unit'
  OrderPriceUnitToOrderUnitNmrtr : String;
  @title : 'Quantity Conversion'
  @description : 'Denominator for Conv. of Order Price Unit into Order Unit'
  OrdPriceUnitToOrderUnitDnmntr : String;
  @title : 'GR Non-Valuated'
  @description : 'Goods Receipt, Non-Valuated'
  GoodsReceiptIsNonValuated : Boolean;
  @title : 'Origin Acceptance'
  @description : 'Acceptance At Origin'
  IsToBeAcceptedAtOrigin : Boolean;
  @title : 'Tax Code'
  @description : 'Tax on sales/purchases code'
  TaxCode : String(2);
  @title : 'Tax Jurisdiction'
  TaxJurisdiction : String(15);
  @title : 'Tax Ctry/Reg.'
  @description : 'Tax Reporting Country/Region'
  TaxCountry : String(3);
  @title : 'Tax Date'
  @description : 'Date for Determining Tax Rates'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  TaxDeterminationDate : Date;
  @title : 'Shipping Instr.'
  @description : 'Shipping Instructions'
  ShippingInstruction : String(2);
  @title : 'Non-deductible'
  @description : 'Non-deductible input tax'
  NonDeductibleInputTaxAmount : String;
  @title : 'Stock Type'
  StockType : String(1);
  @title : 'Valuation Type'
  ValuationType : String(10);
  @title : 'Valuation Category'
  ValuationCategory : String(1);
  @title : 'Rejection Indicator'
  ItemIsRejectedBySupplier : Boolean;
  @title : 'Price Date'
  @description : 'Date of Price Determination'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  PurgDocPriceDate : Date;
  @title : 'Info Record Update'
  @description : 'Indicator: Update Info Record'
  PurchasingInfoRecordUpdateCode : String(1);
  @title : 'Special Stock'
  @description : 'Special Stock Indicator'
  InventorySpecialStockType : String(1);
  @title : 'Del. Type f. Returns'
  @description : 'Delivery Type for Returns to Supplier'
  DeliveryDocumentType : String(4);
  @title : 'Issuing Storage Loc.'
  @description : 'Issuing Storage Location for Stock Transport Order'
  IssuingStorageLocation : String(4);
  @title : 'Allocation Table'
  AllocationTable : String(10);
  @title : 'Item'
  @description : 'Allocation Table Item'
  AllocationTableItem : String(5);
  @title : 'Retail Promotion'
  RetailPromotion : String(10);
  @title : 'Hierarchy Number'
  PurgConfigurableItemNumber : String(40);
  @title : 'Sub-items'
  @description : 'Subitems Exist'
  PurgDocAggrgdSubitemCategory : String(1);
  @title : 'External Sort No.'
  @description : 'External Sort Number'
  PurgExternalSortNumber : String(5);
  @title : 'Batch'
  @description : 'Batch Number'
  Batch : String(10);
  @title : 'Free of Charge'
  @description : 'Free Item'
  PurchasingItemIsFreeOfCharge : Boolean;
  @title : 'Down Payment'
  @description : 'Down Payment Indicator'
  DownPaymentType : String(4);
  @title : 'Down Payment %'
  @description : 'Down Payment Percentage'
  DownPaymentPercentageOfTotAmt : String;
  @title : 'Down Payment Amount'
  @description : 'Down Payment Amount in Document Currency'
  DownPaymentAmount : String;
  @title : 'Due Date for DP'
  @description : 'Due Date for Down Payment'
  @Core.Example.$Type : 'Core.PrimitiveExampleValue'
  @Core.Example.Value : '2017-04-13'
  DownPaymentDueDate : Date;
  @title : 'Expected Value'
  @description : 'Expected Value of Overall Limit'
  ExpectedOverallLimitAmount : String;
  @title : 'Overall Limit'
  OverallLimitAmount : String;
  @title : 'Contract For Limit'
  @description : 'Purchase Contract for Enhanced Limit'
  PurContractForOverallLimit : String(10);
  @title : 'PurCon Itm for Limit'
  @description : 'Purchase Contract Reference Item for Enhanced Limit Item'
  PurContractItemForOverallLimit : String(5);
  @title : 'Material Origin'
  @description : 'Origin of the material'
  BR_MaterialOrigin : String(1);
  @title : 'Material Usage'
  @description : 'Usage of the material'
  BR_MaterialUsage : String(1);
  @title : 'Matl. CFOP Category'
  @description : 'Material CFOP Category'
  BR_CFOPCategory : String(2);
  @title : 'NCM Code'
  @description : 'Brazilian NCM Code'
  BR_NCM : String(16);
  @title : 'HSN/SAC Code'
  @description : 'HSN or SAC Code'
  ConsumptionTaxCtrlCode : String(16);
  @title : 'In-House Production'
  BR_IsProducedInHouse : Boolean;
  @title : 'Season Year'
  ProductSeasonYear : String(4);
  @title : 'Season'
  ProductSeason : String(10);
  @title : 'Collection'
  @description : 'Fashion Collection'
  ProductCollection : String(10);
  @title : 'Theme'
  @description : 'Fashion Theme'
  ProductTheme : String(10);
  @title : 'Season Comp.Ind'
  @description : 'Season Completeness Indicator'
  SeasonCompletenessStatus : String(1);
  @title : 'PSST Grouping Rule'
  ShippingGroupRule : String(4);
  @title : 'PSST Group'
  ShippingGroupNumber : String(10);
  @title : 'Characteristic 1'
  @description : 'Characteristic Value 1'
  ProductCharacteristic1 : String(18);
  @title : 'Characteristic 2'
  @description : 'Characteristic Value 2'
  ProductCharacteristic2 : String(18);
  @title : 'Characteristic 3'
  @description : 'Characteristic Value 3'
  ProductCharacteristic3 : String(18);
  @title : 'Subitem Category'
  @description : 'Subitem Category, Purchasing Document'
  PurgDocSubitemCategory : String(1);
  @title : 'Diversion Status'
  @description : 'Status of Diversion process'
  DiversionStatus : String(1);
  @title : 'Reference Document'
  @description : 'Reference Document number for PO Traceability'
  ReferenceDocumentNumber : String(10);
  @title : 'Reference Item'
  @description : 'Reference Item number for PO Traceability'
  ReferenceDocumentItem : String(6);
  @title : 'Reference Action'
  @description : 'Action for Traceability in  PO'
  PurchaseOrderReferenceType : String(1);
  @title : 'Reference Schedule Line Item number for PO Traceability'
  RefDocSchdLnNmbrForTrcblyInPO : String(4);
  @title : 'VAS Relevant'
  ItemHasValueAddedService : Boolean;
  @title : 'Item'
  @description : 'Item Number of Purchasing Document'
  ValAddedSrvcParentItmNumber : String(5);
  @title : 'Stock Segment'
  StockSegment : String(40);
  SAP__Messages : many Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message_update;
};

@title : 'D_PurOrdGetOutputBinaryDataR'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_D_PurOrdGetOutputBinaryDataR {
  @title : 'MIME type'
  @description : 'HTML content type'
  MimeType : String(128);
  @title : 'Output Data'
  OutputBinaryData : String;
  @title : 'Channel'
  @description : 'Output Channel'
  OutputChannel : String(5);
  @title : 'Document Name'
  OutputDocumentName : String(120);
  @title : 'Recipient'
  @description : 'Recipient ID'
  Recipient : String(10);
  @title : 'Role'
  @description : 'Role Code'
  RecipientRole : String(2);
};

@title : 'D_PurOrdGetOutputBinaryDataR (for create)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_D_PurOrdGetOutputBinaryDataR_create {
  @title : 'MIME type'
  @description : 'HTML content type'
  MimeType : String(128);
  @title : 'Output Data'
  OutputBinaryData : String;
  @title : 'Channel'
  @description : 'Output Channel'
  OutputChannel : String(5);
  @title : 'Document Name'
  OutputDocumentName : String(120);
  @title : 'Recipient'
  @description : 'Recipient ID'
  Recipient : String(10);
  @title : 'Role'
  @description : 'Role Code'
  RecipientRole : String(2);
};

@title : 'D_PurOrdGetOutputBinaryDataR (for update)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_D_PurOrdGetOutputBinaryDataR_update {
  @title : 'MIME type'
  @description : 'HTML content type'
  MimeType : String(128);
  @title : 'Output Data'
  OutputBinaryData : String;
  @title : 'Channel'
  @description : 'Output Channel'
  OutputChannel : String(5);
  @title : 'Document Name'
  OutputDocumentName : String(120);
  @title : 'Recipient'
  @description : 'Recipient ID'
  Recipient : String(10);
  @title : 'Role'
  @description : 'Role Code'
  RecipientRole : String(2);
};

@title : 'SAP__Message'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message {
  code : String;
  message : String;
  target : String;
  additionalTargets : many String;
  transition : Boolean;
  numericSeverity : Integer;
  longtextUrl : String;
};

@title : 'SAP__Message (for create)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message_create {
  code : String;
  message : String;
  target : String;
  additionalTargets : many String;
  transition : Boolean;
  numericSeverity : Integer;
  longtextUrl : String;
};

@title : 'SAP__Message (for update)'
type Order_types.com_sap_gateway_srvd_a2x_api_purchaseorder_2_v0001_SAP__Message_update {
  code : String;
  message : String;
  target : String;
  additionalTargets : many String;
  transition : Boolean;
  numericSeverity : Integer;
  longtextUrl : String;
};

@description : 'The number of entities in the collection. Available when using the [$count](http://docs.oasis-open.org/odata/odata/v4.01/odata-v4.01-part1-protocol.html#sec_SystemQueryOptioncount) query option.'
type Order_types.count : String;

type Order_types.error {
  @mandatory : true
  error : {
    @mandatory : true
    code : String;
    @mandatory : true
    message : String;
    target : String;
    details : many {
      @mandatory : true
      code : String;
      @mandatory : true
      message : String;
      target : String;
    };
    @description : 'The structure of this object is service-specific'
    innererror : { };
  };
};

