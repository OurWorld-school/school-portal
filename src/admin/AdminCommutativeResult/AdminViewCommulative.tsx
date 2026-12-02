import React, { useEffect, useState } from "react";
import AdminLayout from "../AdminDashboard/AdminLayout";
import { styled } from "@mui/material/styles";
import Table from "react-bootstrap/Table";
import TableBody from "@mui/material/TableBody";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import { TextField } from "@mui/material";
import axios from "axios";
import Modal from "react-bootstrap/Modal";

import "react-toastify/dist/ReactToastify.css";
import { ToastContainer, toast } from "react-toastify";
import { FaEdit, FaLock, FaTrash } from "react-icons/fa";
import Button from "@mui/material/Button";
import { BsFillBookmarkCheckFill } from "react-icons/bs";

import { Link } from "react-router-dom";
import CircularIndeterminate from "../../components/Loading/Progress";
import {
  ClassApi,
  CommulativeApi,
  CommulativeDeactivateEditApi,
  CommulativePositionApi,
  UpdateCommulativePositionApi,
  ResultApi,
  SubjectMarksApi,
  SubjectsApi,
  UserApi,
  getAllSchools,
} from "../../APiData/Api";
import { schoolInfo } from "../../store/Info";

const AdminViewCommulative = () => {
  const [selectedSchool, setSelectedSchool] = React.useState<any>("");
  const [selectedClass, setSelectedClass] = React.useState<any>("");
  const [selectedYear, setSelectedYear] = React.useState<any>("");
  const [selectedTerm, setSelectedTerm] = React.useState<any>("");

  const [filteredresultData, setFilteredResultData] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [loader, setLoader] = React.useState(false);
  const [message, setMessage] = React.useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [showSuccess, setShowSuccess] = React.useState(false);
  const [showError, setShowError] = React.useState(false);

  // State to store the API response
  const [usersData, setUsersData] = React.useState<any>([]);
  const [classD, setClassD] = useState([]);
  const [schools, setSchools] = useState([]);
  // Function to handle the select input change
  const handleSelectSchoolChange = (e: any) => {
    setSelectedSchool(e.target.value);
  };
  const handleSelectClassChange = (e: any) => {
    setSelectedClass(e.target.value);
  };

  const [initialFetch, setInitialFetch] = React.useState(true);
  const [Numbers, setNumbers] = React.useState<any>([]);
  // Fetch data from API
  React.useEffect(() => {
    setLoader(true);
    setShowSuccess(true);
    setShowError(true);
    try {
      const fetchData = async () => {
        // Fetch data from your API
        const response = await fetch(CommulativeApi);
        const data = await response.json();

        // Set the fetched data to the state
        const getBaseClass = (name: string) => {
          if (!name) return "";
          const clean = name.replace(/_/g, " ").trim();
          const match = clean.match(/^(Pre[-\s]?Nursery|Nursery\s*\d+|Basic\s*\d+|Primary\s*\d+|JSS\s*\d+|SSS\s*\d+)/i);
          if (match) return match[1];
          const parts = clean.split(/\s+/);
          return parts.length >= 2 ? `${parts[0]} ${parts[1]}` : parts[0] || clean;
        };

        const isClassMatch = (itemClass: string, selected: string) => {
          if (!selected || !itemClass) return false;
          const cleanItem = itemClass.replace(/_/g, " ").trim().toLowerCase();
          const cleanSelected = selected.replace(/_/g, " ").trim().toLowerCase();

          // Exact match
          if (cleanItem === cleanSelected) return true;

          // Strip optional "(all arms)" suffix
          const baseSelected = cleanSelected.replace(/\s*\(all arms\)$/i, "").trim();

          // Match if itemClass starts with baseSelected followed by boundary
          const regex = new RegExp("^" + baseSelected.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&') + "($|\\s|-|_)", "i");
          return regex.test(cleanItem);
        };

        const filtered = data
          .filter(
            (item: any) =>
              item?.schoolName === selectedSchool &&
              isClassMatch(item?.classes, selectedClass) &&
              item?.year === selectedYear &&
              (selectedTerm ? item?.term === selectedTerm : true)
          )
          .sort((a: any, b: any) => Number(b.TotalAverage || 0) - Number(a.TotalAverage || 0));

        setUsersData(filtered);
        setNumbers(
          Array.from({ length: filtered.length }, (_, index) => index + 1)
        );
        setLoader(false);
        setTimeout(() => {
          setShowSuccess(false);
        }, 50);

        // After the initial fetch, setInitialFetch to false
        setInitialFetch(false);
      };

      // Fetch data only if it's the initial fetch or when the year and term are selected
      if (initialFetch || (selectedSchool && selectedClass)) {
        fetchData();
      }
    } catch (error) {
      setLoader(false);
      // navigate("/Basic2-result");
      setTimeout(() => {
        setShowError(false);
      }, 50);

      console.error("Error fetching data:", error);
    }
  }, [initialFetch]);
  React.useEffect(() => {
    // Retrieve selectedYear and selectedTerm from storage
    const storedSchool = localStorage.getItem("selectedSchool");
    const storedClass = localStorage.getItem("selectedClass");
    const storedYear = localStorage.getItem("selectedYear");
    const storedTerm = localStorage.getItem("selectedTerm");
    if (storedSchool) {
      setSelectedSchool(storedSchool);
    }

    if (storedClass) {
      setSelectedClass(storedClass);
    }
    if (storedYear) {
      setSelectedYear(storedYear);
    }
    if (storedTerm) {
      setSelectedTerm(storedTerm);
    }
  }, []);

  React.useEffect(() => {
    // Save selectedYear and selectedTerm to storage
    localStorage.setItem("selectedSchool", selectedSchool);
    localStorage.setItem("selectedClass", selectedClass);
    localStorage.setItem("selectedYear", selectedYear);
    localStorage.setItem("selectedTerm", selectedTerm);
  }, [selectedSchool, selectedClass, selectedYear, selectedTerm]);

  useEffect(() => {
    if (schoolInfo) {
      axios
        .get(getAllSchools)
        .then((response) => {
          setSchools(
            response.data.filter((item: any) => item._id === schoolInfo)
          );
        })
        .catch((error) => {
          console.error("Error fetching Schools:", error);
        });
    }
  }, [schoolInfo]);
  useEffect(() => {
    // Fetch classes when selectedSchoolId changes
    if (schoolInfo) {
      axios
        .get(ClassApi)
        .then((response) => {
          setClassD(
            response.data.filter(
              (item: any) => item?.schoolName?._id === schoolInfo
            )
          );
        })
        .catch((error) => {
          console.error("Error fetching classes:", error);
        });
    }
  }, [schoolInfo]);
  const [show, setShow] = React.useState(false);

  const [Position, setPosition] = React.useState("");
  const [numberInClass, setNumberInClass] = React.useState<number | string>("");

  const handleClose = () => setShow(false);
  const [userId, setUseId] = React.useState(null);

  const handleShow = (row: any) => {
    setShow(true);
    setUseId(row?._id);
    setPosition(row?.Position || "");
    setNumberInClass(row?.numberInClass || usersData?.length || "");
  };
  const handleLoader = () => {
    setLoading(true);
  };
  const submitHandler = (e: any) => {
    e.preventDefault();
    setLoading(true);
    const data: any = {
      Position: Position.trim(),
      numberInClass: numberInClass,
    };

    const headers: any = {
      "Custom-Header": "xxxx-xxxx-xxxx-xxxx",
      "Content-Type": "application/json",
    };

    axios
      .put(UpdateCommulativePositionApi + userId, data, headers)

      .then((res) => {
        console.log(res.data);
        setLoading(false);
        if (res.data) {
          setPosition("");
          setNumberInClass("");
          toast.success("Position and Number in Class updated successfully");
          handleClose();
          window.location.reload();
        } else {
          toast.error(res.data.error);
        }
      })
      .catch((err) => {
        setLoading(false);
        toast.error("Failed to update position and number in class");
      });
  };
  /////to lock result edit
  const [showUp, setShowUp] = React.useState(false);
  const [deActivateResultEdith, setDeActivateResultEdith] =
    React.useState(true);
  const [term, setTerm] = React.useState("");
  const [year, setYear] = React.useState("");

  const [classes, setClasses] = React.useState("");
  const handleShowUp = () => {
    setShowUp(true);
  };
  const handleCloseShowUp = () => setShowUp(false);
  const lockResultHandler = (e: any) => {
    e.preventDefault();
    setLoading(true);
    const data: any = {
      schoolName: usersData?.schoolName,
      term: term,
      classes: usersData?.classes,
      year: year,
      deActivateResultEdith: deActivateResultEdith,
    };

    const headers: any = {
      "Custom-Header": "xxxx-xxxx-xxxx-xxxx",
      "Content-Type": "application/json",
      // Accept: "application/json",
      // body: JSON.stringify(data),
    };

    axios
      .put(CommulativeDeactivateEditApi, data, headers)

      .then((res) => {
        console.log(res.data);
        setLoading(false);
        if (res.data) {
          //   setUser("");

          setDeActivateResultEdith(true);
          setYear("");
          setTerm("");
          setClasses("");
          console.log(res.data);
          toast.success("post sucessful");
          // navigate("/pre-nurseryResult");
          handleClose();
          window.location.reload();
        } else {
          toast.error(res.data.error);
        }
      })
      .catch((err) => {
        setLoading(false);
        toast.error(
          "Failed to create a post, check your network connection or input the correct textfields"
        );
      });
  };
  const handleOverallPosition = (e: any) => {
    e.preventDefault();
    setLoading(true);
    const data: any = {
      schoolName: usersData?.map((item: any) => item?.schoolName),
      term: usersData?.map((item: any) => item?.term),
      classes: usersData?.map((item: any) => item?.classes),
      year: usersData?.map((item: any) => item?.year),
    };

    const headers: any = {
      "Custom-Header": "xxxx-xxxx-xxxx-xxxx",
      "Content-Type": "application/json",
      // Accept: "application/json",
      // body: JSON.stringify(data),
    };

    axios
      .post(CommulativePositionApi, data, headers)

      .then((res) => {
        console.log(res.data);
        setLoading(false);
        if (res.data) {
          console.log(res.data);
          toast.success("post sucessful");
          // navigate("/pre-nurseryResult");
          handleClose();
          window.location.reload();
        } else {
          toast.error(res.data.error);
        }
      })
      .catch((err) => {
        setLoading(false);
        toast.error(
          "Failed to create a post, check your network connection or input the correct textfields"
        );
      });
  };
  return (
    <AdminLayout>
      <div>
        <div className="user-details">
          <div
            className="input-box"
            style={{
              border: "1px solid rgb(229, 50, 56) ",
              borderRadius: "6px",
              padding: "4px",
              marginBottom: "16px",
            }}
          >
            {" "}
            <select value={selectedSchool} onChange={handleSelectSchoolChange}>
              <option value="">Select School</option>
              {schools
                .sort((a: any, b: any) => a.name.localeCompare(b.name))
                .map((classy: any) => (
                  <option key={classy._id} value={classy.name}>
                    {" "}
                    {classy.name.replace(/_/g, " ")}
                  </option>
                ))}
            </select>
          </div>
          <div
            className="input-box"
            style={{
              border: "1px solid rgb(229, 50, 56) ",
              borderRadius: "6px",
              padding: "4px",
              marginBottom: "16px",
            }}
          >
            <select value={selectedClass} onChange={handleSelectClassChange}>
              <option value="">Select Class</option>

              {(() => {
                const getBaseClass = (name: string) => {
                  if (!name) return "";
                  const clean = name.replace(/_/g, " ").trim();
                  const match = clean.match(/^(Pre[-\s]?Nursery|Nursery\s*\d+|Basic\s*\d+|Primary\s*\d+|JSS\s*\d+|SSS\s*\d+)/i);
                  if (match) return match[1];
                  const parts = clean.split(/\s+/);
                  return parts.length >= 2 ? `${parts[0]} ${parts[1]}` : parts[0] || clean;
                };

                const baseClasses = Array.from(
                  new Set(classD.map((c: any) => getBaseClass(c.name)).filter(Boolean))
                );

                return (
                  <>
                    <optgroup label="Entire Grade Levels (All Arms)">
                      {baseClasses.map((base: any) => (
                        <option key={`base-${base}`} value={base}>
                          {base} (All Arms)
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Specific Class Arms">
                      {classD
                        .sort((a: any, b: any) => a.name.localeCompare(b.name))
                        .map((classy: any) => (
                          <option key={classy._id} value={classy.name}>
                            {classy.name.replace(/_/g, " ")}
                          </option>
                        ))}
                    </optgroup>
                  </>
                );
              })()}
            </select>
          </div>
          <div
            className="input-box"
            style={{
              border: "1px solid rgb(229, 50, 56) ",
              borderRadius: "6px",
              padding: "4px",
              marginBottom: "16px",
            }}
          >
            <select
              value={selectedTerm}
              onChange={(e: any) => setSelectedTerm(e.target.value)}
            >
              <option value="">Term</option>

              <option value="3rd_Term"> 3rd Term</option>

              {/* Add more terms as needed */}
            </select>
          </div>
          <div
            className="input-box"
            style={{
              border: "1px solid rgb(229, 50, 56) ",
              borderRadius: "6px",
              padding: "4px",
              marginBottom: "16px",
            }}
          >
            <select
              value={selectedYear}
              onChange={(e: any) => setSelectedYear(e.target.value)}
            >
              <option value="">Academic Year</option>
              <option value="2023/2024"> 2023/2024</option>
              <option value="2024/2025"> 2024/2025</option>
              <option value="2025/2026"> 2025/2026</option>
              <option value="2026/2027"> 2026/2027</option>
              <option value="2027/2028"> 2027/2028</option>
              <option value="2028/2029"> 2028/2029</option>
              <option value="2029/2030"> 2029/2030</option>
              <option value="2030/2031"> 2030/2031</option>

              {/* Add more terms as needed */}
            </select>
          </div>
        </div>
        <>
          <button
            style={{
              border: "1px solid red",
              width: "150px",
              height: "50px",
              borderRadius: "6px",
              marginLeft: "5px",
            }}
            onClick={() => setInitialFetch(true)}
          >
            Fetch Result
          </button>
          {loader && <CircularIndeterminate />}
          {/* <Message type="success" message="Success! Result Found" />
            <Message type="error" message="Error! No Result" /> */}
        </>
      </div>
      <div
        style={{ marginLeft: "auto", marginRight: "auto", marginTop: "30px" }}
      >
        <Table responsive striped bordered>
          <thead
            style={{
              backgroundColor: "rgb(229, 50, 56)",
              color: "white",
              fontSize: "medium",
              fontWeight: "500",
            }}
          >
            <tr>
              <th>No:</th>
              <th>Image</th>
              <th>First Name</th>
              <th>Last Name</th>
              <th>Class</th>
              <th>School Reg No</th>
              <th>School Name</th>
              <th>Term</th>
              <th>Year</th>
              <th>Total Score</th>
              <th>Total Average</th>
              <th>Total Grade</th>
              <th>Position</th>
              <th>Number In Class</th>
              <th>Form Teacher Remark</th>
              <th>Head Teacher</th>
              <th className="text-center">
                <h4 style={{ color: "yellow" }}>*Automatic*</h4>
                <h3>Assign Position</h3>
              </th>
              <th className="text-center">
                <h4 style={{ color: "yellow" }}>*Manual*</h4>
                <h3>Assign Position</h3>
              </th>
              <th>View Result Details</th>
              <th>Update/Edit Result Field</th>
              <th>Lock Edit Result</th>
            </tr>
          </thead>
          <tbody>
            {usersData
              ?.sort((a: any, b: any) => Number(b?.TotalAverage || 0) - Number(a?.TotalAverage || 0))
              .map((row: any, index: any) => (
                <tr key={index}>
                  <td>{Numbers[index]}</td>
                  <td style={{ width: "20px", height: "70px" }}>
                    <img
                      src={row?.user?.passportPhoto}
                      alt="img"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />{" "}
                  </td>
                  <td>{row?.user?.firstName}</td>
                  <td>{row?.user?.lastName}</td>
                  <td>{row?.classes} </td>
                  <td>{row?.schoolRegNumber} </td>
                  <td>{row?.schoolName.replace(/_/g, " ")} </td>

                  <td>{row?.term.replace(/_/g, " ")}</td>
                  <td>{row?.year}</td>
                  <td>{row?.TotalScore}</td>
                  <td>{row?.TotalAverage != null ? parseFloat(row.TotalAverage).toFixed(2) : ''}</td>
                  <td>{row?.TotalGrade}</td>
                  <td>{row?.Position}</td>

                  <td>{row?.numberInClass || usersData?.length || 0} </td>
                  <td>{row?.Remark}</td>
                  <td>{row?.HmRemark}</td>

                  <td>
                    <form onSubmit={handleOverallPosition}>
                      <Button
                        className="btn-sm"
                        type="submit"
                        // onClick={() => handleShow(row?._id)}
                      >
                        <FaEdit /> Generate Position
                      </Button>
                    </form>
                  </td>
                  <td>
                    <Button
                      className="btn-sm"
                      onClick={() => handleShow(row)}
                    >
                      <FaEdit />
                    </Button>
                  </td>
                  <Modal show={show} onHide={handleClose} centered>
                    <Modal.Header closeButton>
                      <Modal.Title>Student Position & Number in Class</Modal.Title>
                    </Modal.Header>
                    <form onSubmit={submitHandler}>
                      <Modal.Body>
                        <TextField
                          variant="outlined"
                          margin="normal"
                          fullWidth
                          id="Position"
                          label="Position (Optional - leave empty to hide)"
                          name="Position"
                          placeholder="e.g. 1st, 2nd, 3rd or leave blank"
                          autoFocus
                          value={Position}
                          onChange={(e) => setPosition(e.target.value)}
                        />
                        <TextField
                          variant="outlined"
                          margin="normal"
                          fullWidth
                          id="numberInClass"
                          label="Number In Class"
                          name="numberInClass"
                          type="number"
                          value={numberInClass}
                          onChange={(e) => setNumberInClass(Number(e.target.value))}
                        />
                      </Modal.Body>
                      <Modal.Footer>
                        <Button onClick={handleClose}>Close</Button>
                        {loading ? (
                          <CircularIndeterminate />
                        ) : (
                          <div
                            className="d-flex justify-content-center"

                            // onClick={handleLoader}
                          >
                            <Button
                              fullWidth
                              onSubmit={handleLoader}
                              type="submit"
                            >
                              Assign Position
                            </Button>
                            <ToastContainer />
                          </div>
                        )}
                      </Modal.Footer>
                    </form>
                  </Modal>
                  {/* modal */}
                  <td>
                    {" "}
                    <Link to={`/view-student-commulative/${row?._id}`}>
                      <Button className="btn-sm">
                        <BsFillBookmarkCheckFill />{" "}
                      </Button>
                    </Link>{" "}
                  </td>
                  <td
                    style={{
                      textAlign: "center",
                      color: "red",
                      fontSize: "small",
                    }}
                  >
                    {row?.deActivateResultEdith === true ? (
                      <> Result Editing is locked by admin</>
                    ) : (
                      <>
                        {" "}
                        <Link to={`/update-student-commulative-result/${row?._id}`}>
                          <Button className="btn-sm">
                            <FaEdit />{" "}
                          </Button>
                        </Link>{" "}
                      </>
                    )}
                  </td>
                  <td>
                    <Button className="btn-sm" onClick={() => handleShowUp()}>
                      <FaLock />
                    </Button>
                  </td>
                  <Modal show={showUp} onHide={handleCloseShowUp} centered>
                    <Modal.Header closeButton>
                      <Modal.Title>Lock Editing of result</Modal.Title>
                    </Modal.Header>
                    <form onSubmit={lockResultHandler}>
                      <Modal.Body>
                        <select
                          value={year}
                          onChange={(e) => setYear(e.target.value)}
                        >
                          <option value="">Academic Year</option>
                          <option value="2023/2024"> 2023/2024</option>
                          <option value="2024/2025"> 2024/2025</option>
                          <option value="2025/2026"> 2025/2026</option>
                          <option value="2026/2027"> 2026/2027</option>
                          <option value="2027/2028"> 2027/2028</option>
                          <option value="2028/2029"> 2028/2029</option>
                          <option value="2029/2030"> 2029/2030</option>
                          <option value="2030/2031"> 2030/2031</option>
                          {/* Add more years as needed */}
                        </select>
                        <select
                          value={term}
                          onChange={(e) => setTerm(e.target.value)}
                        >
                          <option value="">Select Result Term</option>
                          <option value="1st-Term">1st Term</option>
                          <option value="2nd-Term">2nd Term</option>
                          <option value="3rd-Term">3rd Term</option>

                          {/* Add more terms as needed */}
                        </select>
                      </Modal.Body>
                      <Modal.Footer>
                        <Button onClick={handleCloseShowUp}>Close</Button>
                        {loading ? (
                          <CircularIndeterminate />
                        ) : (
                          <div
                            className="d-flex justify-content-center"

                            // onClick={handleLoader}
                          >
                            <Button
                              fullWidth
                              onSubmit={handleLoader}
                              type="submit"
                            >
                              Lock Result
                            </Button>
                            <ToastContainer />
                          </div>
                        )}
                      </Modal.Footer>
                    </form>
                  </Modal>
                </tr>
              ))}
          </tbody>
        </Table>
      </div>
    </AdminLayout>
  );
};

export default AdminViewCommulative;
