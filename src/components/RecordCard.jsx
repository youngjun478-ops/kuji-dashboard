function RecordCard({ record, onSelect, isSelected }) {
  return (
    <div
      className={`record-card ${isSelected ? "selected" : ""}`}
      onClick={() => onSelect(record)}
    >
      <div className="record-card-top">
        <h3>{record.title}</h3>
        <span className="score-badge">Score {record.purchaseScore}</span>
      </div>

      <p><strong>Date:</strong> {record.datetime}</p>
      <p><strong>Store:</strong> {record.location}</p>
      <p><strong>Structure:</strong> {record.structure}</p>
      <p><strong>IP:</strong> {record.ip}</p>
      <p><strong>Result:</strong> {record.observation}</p>
      <p><strong>Purchase:</strong> {record.purchase}</p>
      <p><strong>Activity:</strong> {record.activity}</p>
    </div>
  );
}

export default RecordCard;