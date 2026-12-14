// Current dessert records have translated descriptions but no Russian names.
// Match source text so an edited CMS name can never inherit a stale label.
const names = new Map([
  ["Panforte", "Панфорте"],
  ["Custard éclair", "Эклер с заварным кремом"],
  ["Pistachio cream éclair", "Эклер с фисташковым кремом"],
  ["Chocolate cream éclair", "Эклер с шоколадным кремом"],
  ["Vecrīga pastry", "Вецрига"],
  ["Honey cake", "Медовик"],
  ["Almond chocolate cake", "Миндально-шоколадный торт"],
  ["Milk chocolate cake with lingonberries", "Торт из молочного шоколада с брусникой"],
  ["Chocolate and forest berry cake", "Шоколадный торт с лесными ягодами"],
  ["Chocolate cheesecake with cookie crisps", "Шоколадный чизкейк с хрустящим печеньем"],
  ["Riga Black Balsam Blackcurrant chocolate cake", "Шоколадный торт с Рижским чёрным бальзамом и смородиной"],
  ["Illy Cappuccino chocolate cake", "Шоколадный торт «Капучино» Illy"],
  ["Berliner with salted caramel cream filling", "Берлинер с кремом из солёной карамели"],
  ["Berliner with pistachio cream and raspberry jam", "Берлинер с фисташковым кремом и малиновым джемом"],
  ["Passion fruit cream and meringue éclair", "Эклер с кремом из маракуйи и меренгой"],
  ["Napoleon cake", "Торт «Наполеон»"],
  ["Rhubarb tray bake with egg-white foam", "Пирог с ревенём и взбитыми белками"],
  ["Plum tray bake", "Сливовый пирог"],
  ["Berry and curd cheese tray bake", "Творожный пирог с ягодами"],
  ["Puff pastry apple tray bake", "Слоёный яблочный пирог"],
  ["Curd cheese and apricot tray bake", "Творожный пирог с абрикосами"],
  ["Canelé", "Канеле"],
  ["Large cookie assortment", "Ассорти большого печенья"],
]);

export function localizedProduct(item) {
  return item.nameRu || !names.has(item.nameEn) ? item : { ...item, nameRu: names.get(item.nameEn) };
}
