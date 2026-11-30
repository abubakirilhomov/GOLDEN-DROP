import InventoryItem from './InventoryItem';

export default function InventoryGrid({ items, onSelect }) {
  return <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">{items.map((item) => <InventoryItem key={item.id} item={item} onClick={onSelect} />)}</div>;
}
