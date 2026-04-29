import { Supplier } from "../types/supplier";
import { SupplierStatus } from "../enums/supplierStatus";

export const SampleSuppliers: Supplier[] = [
  {
    id: "SUP-001",
    name: "ABC Suppliers Inc.",
    email: "contact@abcsuppliers.com",
    phone: "+1-555-2001",
    status: SupplierStatus.ACTIVE,
    address: {
      country: "Rwanda",
      province: "Kigali",
      district: "Nyarugenge",
      sector: "Nyamirambo",
      cell: "Nyamirambo",
      village: "Nyamirambo",
      streetAddress: "123 Supplier St"
    }
  },
  {
    id: "SUP-002",
    name: "XYZ Trading Co.",
    email: "info@xyztrading.com",
    phone: "+1-555-2002",
    status: SupplierStatus.ACTIVE,
    address: {
      country: "Rwanda",
      province: "Kigali",
      district: "Gasabo",
      sector: "Kimisagara",
      cell: "Kimisagara",
      village: "Kimisagara",
      streetAddress: "789 Trade Blvd"
    }
  },
  {
    id: "SUP-003",
    name: "Global Supplies Ltd.",
    email: "sales@globalsupplies.com",
    phone: "+1-555-2003",
    status: SupplierStatus.ACTIVE,
    address: {
      country: "Rwanda",
      province: "Kigali",
      district: "Kicukiro",
      sector: "Gikondo",
      cell: "Gikondo",
      village: "Gikondo",
      streetAddress: "321 Global Way"
    }
  },
  {
    id: "SUP-004",
    name: "Tech Innovations",
    email: "orders@techinnov.com",
    phone: "+1-555-2004",
    status: SupplierStatus.ACTIVE
  },
  {
    id: "SUP-005",
    name: "Gadget Hub",
    phone: "+1-555-2005",
    status: SupplierStatus.SUSPENDED
  }
];
