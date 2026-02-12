namespace teashop;

using { cuid } from '@sap/cds/common';

entity Teas : cuid {
  name  : String ;
  price : Decimal;
  stock : Integer;
  
}
