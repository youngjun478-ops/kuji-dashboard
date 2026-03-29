function RecordDetail({ record }) {
  if (!record) {
    return (
      <div className="record-detail empty">
        <p>Select a record from the left panel.</p>
      </div>
    );
  }

  return (
    <div className="record-detail">
      <h2>{record.title}</h2>

      <div className="detail-grid">
        <p><strong>Date:</strong> {record.datetime}</p>
        <p><strong>Store:</strong> {record.location}</p>
        <p><strong>Structure:</strong> {record.structure}</p>
        <p><strong>IP:</strong> {record.ip}</p>
        <p><strong>Observation:</strong> {record.observation}</p>
        <p><strong>Purchase Score:</strong> {record.purchaseScore}</p>
        <p><strong>Pre-Purchase Stage:</strong> {record.prePurchaseStage}</p>
        <p><strong>Purchase:</strong> {record.purchase}</p>
        <p><strong>Activity:</strong> {record.activity}</p>
      </div>

      <div className="detail-content">
        <strong>Summary</strong>
        <p>{record.summary}</p>
      </div>

      <div className="detail-content">
        <strong>Full Record</strong>
        <p>{record.content}</p>
      </div>

      {record.note && (
        <div className="detail-content">
          <strong>Note</strong>
          <p>{record.note}</p>
        </div>
      )}
    </div>
  );
}

export default RecordDetail;