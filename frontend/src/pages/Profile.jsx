import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { MapPin, Plus, Trash2, User } from "lucide-react";
import { shopContext } from "../context/ShopContext";
import WoodenButton from "../components/ui/WoodenButton";
import { RoyalPageHeader, BrassRivets } from "../components/ui/DivineCrest";

const Profile = () => {
  const navigate = useNavigate();
  const { token, backend_url, userProfile, fetchUserProfile } =
    useContext(shopContext);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [addresses, setAddresses] = useState([]);
  const [newAddress, setNewAddress] = useState({
    label: "Home",
    firstName: "",
    lastName: "",
    street: "",
    city: "",
    state: "",
    zipcode: "",
    country: "India",
    phone: "",
  });

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    if (userProfile) {
      setName(userProfile.name || "");
      setPhone(userProfile.phone || "");
      setAddresses(userProfile.addresses || []);
    }
  }, [token, userProfile, navigate]);

  const saveProfile = async (nextAddresses = addresses) => {
    try {
      const res = await axios.post(
        `${backend_url}/api/user/profile`,
        { name, phone, addresses: nextAddresses },
        { headers: { token } }
      );
      if (res.data.success) {
        await fetchUserProfile(token);
        toast.success("Profile saved");
      } else {
        toast.error(res.data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const addAddressHandler = async (e) => {
    e.preventDefault();
    const updated = [...addresses, newAddress];
    setAddresses(updated);
    await saveProfile(updated);
    setNewAddress({
      label: "Home",
      firstName: "",
      lastName: "",
      street: "",
      city: "",
      state: "",
      zipcode: "",
      country: "India",
      phone: "",
    });
  };

  const deleteAddressHandler = async (idx) => {
    const updated = addresses.filter((_, i) => i !== idx);
    setAddresses(updated);
    await saveProfile(updated);
  };

  return (
    <div className="bg-[#F5F0E5] min-h-[75vh]">
      <RoyalPageHeader
        eyebrow="My Account"
        title="Profile &"
        highlight="Saved Addresses"
        subtitle="Update your contact details and save delivery addresses for faster checkout."
      />

      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-12 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 relative wood-grain-walnut text-[#F5F0E5] border-2 border-[#AD8A50] p-7 space-y-5">
          <BrassRivets />
          <div className="flex items-center gap-3 border-b border-[#694630] pb-4">
            <div className="w-11 h-11 bg-[#211A15] border border-[#AD8A50] flex items-center justify-center">
              <User className="w-5 h-5 text-[#AD8A50]" />
            </div>
            <div>
              <p className="font-editorial text-2xl text-[#F5F0E5]">
                {userProfile?.name || "Customer"}
              </p>
              <p className="text-xs text-[#C8B394]">{userProfile?.email}</p>
            </div>
          </div>

          <div>
            <label className="block font-crest text-[10px] uppercase tracking-[0.16em] text-[#AD8A50] mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#F5F0E5] text-[#211A15] border border-[#AD8A50] px-3.5 py-2.5 text-sm outline-none"
            />
          </div>

          <div>
            <label className="block font-crest text-[10px] uppercase tracking-[0.16em] text-[#AD8A50] mb-1.5">
              Phone Number
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 ..."
              className="w-full bg-[#F5F0E5] text-[#211A15] border border-[#AD8A50] px-3.5 py-2.5 text-sm outline-none"
            />
          </div>

          <div className="pt-2">
            <WoodenButton
              variant="primary"
              size="md"
              hanging
              onClick={() => saveProfile(addresses)}
            >
              Save Profile
            </WoodenButton>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="border border-[#896447] bg-[#F5F0E5] carved-frame p-6">
            <h2 className="font-editorial text-2xl text-[#211A15] mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#AD8A50]" />
              Saved Addresses
            </h2>

            {addresses.length === 0 ? (
              <p className="text-sm text-[#694630]">
                No saved addresses yet. Add an address below for faster
                checkout.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((addr, idx) => (
                  <div
                    key={idx}
                    className="border border-[#896447] parchment-texture p-4 flex justify-between gap-3"
                  >
                    <div className="text-xs space-y-1 text-[#4A2E22]">
                      <p className="font-crest text-[10px] tracking-[0.18em] uppercase text-[#896447]">
                        {addr.label}
                      </p>
                      <p className="font-semibold text-sm text-[#211A15]">
                        {addr.firstName} {addr.lastName}
                      </p>
                      <p>{addr.street}</p>
                      <p>
                        {addr.city}, {addr.state} {addr.zipcode}
                      </p>
                      <p>{addr.country}</p>
                      <p>{addr.phone}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteAddressHandler(idx)}
                      aria-label="Delete address"
                      className="text-[#7A2E26] self-start p-1 hover:bg-[#F5F0E5] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={addAddressHandler}
            className="border border-[#694630] parchment-texture carved-frame p-6 space-y-4"
          >
            <h3 className="font-editorial text-2xl text-[#211A15] flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#AD8A50]" />
              Add New Delivery Address
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Label (e.g. Home)"
                value={newAddress.label}
                onChange={(e) =>
                  setNewAddress((p) => ({ ...p, label: e.target.value }))
                }
                className="bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-sm"
                required
              />
              <input
                type="text"
                placeholder="First Name"
                value={newAddress.firstName}
                onChange={(e) =>
                  setNewAddress((p) => ({ ...p, firstName: e.target.value }))
                }
                className="bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-sm"
                required
              />
              <input
                type="text"
                placeholder="Last Name"
                value={newAddress.lastName}
                onChange={(e) =>
                  setNewAddress((p) => ({ ...p, lastName: e.target.value }))
                }
                className="bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-sm"
                required
              />
            </div>

            <input
              type="text"
              placeholder="Street / House No. / Apartment"
              value={newAddress.street}
              onChange={(e) =>
                setNewAddress((p) => ({ ...p, street: e.target.value }))
              }
              className="w-full bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-sm"
              required
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <input
                type="text"
                placeholder="City"
                value={newAddress.city}
                onChange={(e) =>
                  setNewAddress((p) => ({ ...p, city: e.target.value }))
                }
                className="bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-sm"
                required
              />
              <input
                type="text"
                placeholder="State"
                value={newAddress.state}
                onChange={(e) =>
                  setNewAddress((p) => ({ ...p, state: e.target.value }))
                }
                className="bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-sm"
                required
              />
              <input
                type="text"
                placeholder="Zipcode"
                value={newAddress.zipcode}
                onChange={(e) =>
                  setNewAddress((p) => ({ ...p, zipcode: e.target.value }))
                }
                className="bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-sm"
                required
              />
              <input
                type="text"
                placeholder="Phone"
                value={newAddress.phone}
                onChange={(e) =>
                  setNewAddress((p) => ({ ...p, phone: e.target.value }))
                }
                className="bg-[#F5F0E5] border border-[#896447] px-3 py-2 text-sm"
                required
              />
            </div>

            <WoodenButton type="submit" variant="primary" size="md">
              Add Address
            </WoodenButton>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
