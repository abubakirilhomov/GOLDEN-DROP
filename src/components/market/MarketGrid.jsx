import MarketSkinCard from './MarketSkinCard';

export default function MarketGrid({ listings, currentUserId, onSelect, onBuy, onCancel }) {
  return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{listings.map((listing) => <MarketSkinCard key={listing.id} listing={listing} isMine={listing.seller?.id === currentUserId} onSelect={onSelect} onBuy={onBuy} onCancel={onCancel} />)}</div>;
}
