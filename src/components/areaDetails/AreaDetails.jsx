import "./AreaDetails.css"; 
import { FaUsers, FaHandsHelping, FaHome, FaBook, FaGlobe } from "react-icons/fa";
import TopBar from "../topBar/TopBar.jsx";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const iconMap = {
  FaUsers: <FaUsers />,
  FaHandsHelping: <FaHandsHelping />,
  FaHome: <FaHome />,
  FaBook: <FaBook />,
  FaGlobe: <FaGlobe />,
};

const AreaDetails = ({ currentOperator, areas, onDeleteArea, onEditArea }) => {

  const settings = {
    dots: false,          // bolitas de navegación
    infinite: true,      // loop infinito
    speed: 500,
    slidesToShow: Math.min(areas.length, 4) || 1,     // cantidad de tarjetas visibles
    slidesToScroll: 1,   // cantidad que se mueven por vez
    
    responsive: [
      {
        breakpoint: 768, // para tablets y móviles
        settings: {
          slidesToShow: 1,
        },
      },
    ],
  };

  return (
    <div>
      <TopBar currentOperator={currentOperator} />
      <div id="fondo" className="areas-page">
         <h2 className="areas-title">Áreas</h2>
        <div className="container py-3 areas-slider-container">
          {areas.length > 0 ? (
            <Slider {...settings}>
              {areas.map((mesa) => (
                <div key={mesa.id} className="area-card-wrapper">
                  <div className="area-card">
                    <div
                      className="icon-circle"
                      style={{ backgroundColor: mesa.color }}
                    >
                      {iconMap[mesa.icono]}
                    </div>
                    <div className="card-body">
                      <h5 className="card-title">{mesa.titulo}</h5>
                      <p className="card-text">{mesa.desc}</p>
                      <div className="card-buttons">
                        <button className="btn-action edit" type="button" onClick={() => onEditArea(mesa.id)}>
                          <i className="bi bi-pencil-square"></i> Editar
                        </button>
                        <button className="btn-action delete" type="button" onClick={() => onDeleteArea(mesa.id)}>
                          <i className="bi bi-trash"></i> Eliminar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </Slider>
          ) : (
            <div className="areas-empty-state shadow-sm">
              No hay áreas registradas.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AreaDetails;
