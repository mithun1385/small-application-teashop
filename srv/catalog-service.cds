using { teashop as db } from '../db/schema';

service TeaService {
  entity teas as projection on db.Teas;
action sellTea(
  teaID : UUID,
  qty   : Integer
) returns {
  message : String;
  remainingStock : Integer;
};

}

