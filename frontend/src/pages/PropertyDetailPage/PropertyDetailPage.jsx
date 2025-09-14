import React, { useState, useEffect, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { FaArrowLeft, FaHome, FaMapMarkerAlt, FaTag, FaPaw, FaCar, FaUsers, FaInfoCircle, FaDoorOpen, FaRulerCombined, FaFlag } from "react-icons/fa";
import { buildApi, buildUpload } from '../../services/apiConfig';
import { AuthContext } from '../../context/AuthContext';
 
import "./PropertyDetailPage.css";

const PropertyDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [property, setProperty] = useState(null);
    const [loading, setLoading] = useState(true);
    const { userRole } = useContext(AuthContext);
 

    useEffect(() => {
        const fetchProperty = async () => {
            try {
                const response = await fetch(buildApi(`/properties/${id}`));
                if (!response.ok) {
                    throw new Error("Failed to fetch property");
                }
                const data = await response.json();
                // Normalize media URLs
                const norm = { ...data };
                if(norm.images) norm.images = norm.images.map(img => buildUpload(img));
                if(norm.video) norm.video = buildUpload(norm.video);
                // landlordProfile media normalization
                if(norm.landlordProfile && norm.landlordProfile.profilePic && !norm.landlordProfile.profilePic.startsWith('http')) {
                    norm.landlordProfile.profilePic = buildUpload(`/profiles/${norm.landlordProfile.profilePic}`);
                }
                setProperty(norm);
                setLoading(false);
            } catch (error) {
                toast.error("Error fetching property details");
                console.error("Error:", error);
                setLoading(false);
            }
        };
        fetchProperty();
    }, [id]);

    if (loading) return (
        <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading property details...</p>
        </div>
    );
    
    if (!property) return (
        <div className="error-message">
            <h3>Property not found</h3>
            <button className="back-btn" onClick={() => navigate(-1)}>
                <FaArrowLeft /> Back to Listings
            </button>
        </div>
    );

    // Slideshow settings
    const sliderSettings = {
        dots: true,
        infinite: property.images && property.images.length > 1,
        speed: 500,
        slidesToShow: 1,
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 3000,
        arrows: true,
    };

 
 

    return (
        <div className="property-detail-container">
            <div className="detail-glass-header">
                <button onClick={() => navigate(-1)} className="back-btn">
                    <FaArrowLeft /> Back to Listings
                </button>
                <div className="property-header">
                    <h1 className="gradient-text">{property.title}</h1>
                    <p className="property-location"><FaMapMarkerAlt /> {property.barangay}, San Jose Del Monte</p>
                </div>
            </div>

            <div className="property-content">
                {/* Left Side: Media (Video if exists + Image Slideshow) */}
                <div className="property-gallery glass-panel">
                    {property.video && (
                        <div className="video-wrapper">
                            <video
                                src={property.video}
                                controls
                                preload="none"
                                className="property-video-player"
                                poster={property.images && property.images[0] ? property.images[0] : undefined}
                                onError={(e)=>{ e.currentTarget.style.display='none'; }}
                            />
                        </div>
                    )}
                    <Slider {...sliderSettings}>
                        {property.images && property.images.length > 0 ? (
                            property.images.map((image, index) => (
                                <div key={index} className="slider-item">
                                    <img
                                        src={image}
                                        alt={`Property ${index + 1}`}
                                        className="property-gallery-image"
                                        loading="lazy"
                                    />
                                </div>
                            ))
                        ) : (
                            <div className="slider-item">
                                <img
                                    src="/default-property.jpg"
                                    alt="Default Property"
                                    className="property-gallery-image"
                                />
                            </div>
                        )}
                    </Slider>
                </div>

                {/* Right Side: Property Details */}
                <div className="property-info glass-panel">
                    <div className="price-section">
                        <h2>₱{property.price.toLocaleString()}</h2>
                        <span className="property-badge">{property.category}</span>
                    </div>

                    <div className="property-features">
                        <div className="feature">
                            <FaUsers className="feature-icon" />
                            <span>{property.occupancy} {property.occupancy === 1 ? 'Person' : 'People'}</span>
                        </div>
                        {Number(property.numberOfRooms) > 0 && (
                            <div className="feature">
                                <FaDoorOpen className="feature-icon" />
                                <span>{property.numberOfRooms} {property.numberOfRooms === 1 ? 'Room' : 'Rooms'}</span>
                            </div>
                        )}
                        {Number(property.areaSqm) > 0 && (
                            <div className="feature">
                                <FaRulerCombined className="feature-icon" />
                                <span>{property.areaSqm} sqm</span>
                            </div>
                        )}
                        {property.petFriendly && (
                            <div className="feature">
                                <FaPaw className="feature-icon" />
                                <span>Pet Friendly</span>
                            </div>
                        )}
                        {property.parking && (
                            <div className="feature">
                                <FaCar className="feature-icon" />
                                <span>Parking Available</span>
                            </div>
                        )}
                    </div>

                    <div className="details-section">
                        <h3><FaInfoCircle /> Property Details</h3>
                        <div className="detail-item">
                            <FaHome className="detail-icon" />
                            <div>
                                <strong>Address:</strong>
                                <p>{property.address}</p>
                            </div>
                        </div>
                        {Number(property.numberOfRooms) > 0 && (
                            <div className="detail-item">
                                <FaDoorOpen className="detail-icon" />
                                <div>
                                    <strong>Number of Rooms:</strong>
                                    <p>{property.numberOfRooms}</p>
                                </div>
                            </div>
                        )}
                        {Number(property.areaSqm) > 0 && (
                            <div className="detail-item">
                                <FaRulerCombined className="detail-icon" />
                                <div>
                                    <strong>Property Size:</strong>
                                    <p>{property.areaSqm} sqm</p>
                                </div>
                            </div>
                        )}
                        {property.landmarks && (
                            <div className="detail-item">
                                <FaMapMarkerAlt className="detail-icon" />
                                <div>
                                    <strong>Nearby Landmarks:</strong>
                                    <p>{property.landmarks}</p>
                                </div>
                            </div>
                        )}
                        {property.rules && (
                            <div className="detail-item">
                                <FaInfoCircle className="detail-icon" />
                                <div>
                                    <strong>House Rules:</strong>
                                    <p>{property.rules}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {property.description && (
                        <div className="description-section">
                            <h3>Description</h3>
                            <p>{property.description}</p>
                        </div>
                    )}

                    {property.landlordProfile && (
                        <div className="landlord-card">
                            <div className="landlord-card-header">
                                <img src={property.landlordProfile.profilePic || '/default-avatar.png'} alt={property.landlordProfile.fullName} className="landlord-card-avatar" />
                                <div className="landlord-card-meta">
                                    <h4>{property.landlordProfile.fullName} {property.landlordProfile.verified && <span className="verified-badge" title="Verified">✔</span>}</h4>
                                    {property.landlordProfile.address && <p className="landlord-address">{property.landlordProfile.address}</p>}
                                    {property.landlordProfile.contactNumber && <p className="landlord-contact">📞 {property.landlordProfile.contactNumber}</p>}
                                </div>
                            </div>
                            <div className="landlord-card-actions">
                                <button type="button" className="landlord-profile-btn" onClick={()=>navigate(`/landlord/${property.landlordProfile.id}`)}>View Landlord Profile</button>
 
                            </div>
                        </div>
                    )}

                    <div className="detail-actions">
                        <button className="contact-btn">Contact Owner</button>
 
                    </div>
                </div>
            </div>
 
        </div>
    );
};

export default PropertyDetailPage;