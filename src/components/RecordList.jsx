import RecordCard from "./RecordCard";

function RecordList({ records, selectedRecord, onSelect }) {
  if (records.length === 0) {
    return <p className="no-result">No records found.</p>;
  }

  return (
    <div className="record-list">
      {records.map((record) => (
        <RecordCard
          key={record.id}
          record={record}
          onSelect={onSelect}
          isSelected={selectedRecord?.id === record.id}
        />
      ))}
    </div>
  );
}

export default RecordList;