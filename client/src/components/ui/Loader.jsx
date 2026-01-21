import './Loader.css';

function Loader({ size = 'medium', centered = false, text = '' }) {
  return (
    <div className={`loader-wrapper ${centered ? 'centered' : ''}`}>
      <div className={`loader loader-${size}`}>
        <div className="loader-spinner"></div>
      </div>
      {text && <p className="loader-text">{text}</p>}
    </div>
  );
}

export default Loader;
