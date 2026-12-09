# PotholeGrade: Dashcam-Based Pothole Severity Grading for Road Maintenance Engineers

|Student Name|Frem Fredric Baring Patalinghug|
|---|---|
|Student ID|1078|
|Cohort|Weekday|
|Lecturer|Dr. Geetha Mohan|
|Domain|Civil Engineering|
|AI technique(s)|Image classification (transfer learning with CNNs)|
|Submission date|19 November 2026|
|Word count|Approx. 1,720 (main text only, excluding tables and references)|
# Project Summary
Road damage detection has advanced rapidly, yet most systems only report whether a defect is present, and they are trained and tested largely on daytime, clear-weather images. Civil engineers need to know how severe a defect is so that repairs can be prioritised, and road users need detection to remain reliable at night and in rain. This project proposes PotholeGrade, an image classification system that grades pothole severity in dashcam-style images as minor, moderate or severe. A lightweight and a larger pretrained convolutional neural network will be fine-tuned on a public road damage dataset with severity labels derived from annotation size, compared on accuracy, F1-score, model size and inference time, and tested on a separate night and wet-weather dataset. The best model will be delivered through an interactive Gradio prototype that supports maintenance prioritisation.

**Keywords:** road damage detection; pothole severity; image classification; transfer learning; night-time robustness; civil engineering
# 1. Introduction
## 1.1 Domain and Community
This project sits within civil engineering, specifically transport infrastructure maintenance in the United Arab Emirates. Its users are road engineers and maintenance teams at road authorities, who must keep extensive road networks safe and serviceable [TO CITE: UAE road network or maintenance source], and the motorists who depend on those roads. Poor road surfaces damage vehicles and contribute to accidents, with Abdelwahed et al. (2025) citing government figures of 5,626 deaths from pothole-related accidents in India between 2018 and 2020. Because maintenance budgets are limited, engineers must decide which defects to repair first, so tools that help grade and prioritise damage support both public safety and efficient spending.
## 1.2 AI Techniques and Tools
The project uses image classification with transfer learning, a technique taught in the unit. Two pretrained convolutional neural networks, a lightweight model such as MobileNetV2 and a larger one such as ResNet-50, will be fine-tuned to classify pothole severity. Development will use Python, TensorFlow/Keras, NumPy, Pandas and Matplotlib in Google Colab, and the final model will be deployed as a Gradio web prototype.
# 2. Problem Statement
In the UAE, road networks underpin the economy and daily mobility, and road engineers and maintenance authorities are responsible for keeping them safe and serviceable [TO CITE: UAE source]. However, road surface damage such as potholes and cracks is difficult to find and prioritise at scale. Inspection has traditionally depended on manual surveys, which consume considerable time and resources across large networks (Mohan Prakash and Sriharipriya, 2022). Automated detection reduces this burden, but most systems only report whether damage is present, leaving engineers without an indication of how urgent each defect is.

Abdelwahed et al. (2025) note that road damage is a significant cause of vehicle damage, injuries and accidents, and report that detection quality can fall sharply outside ideal conditions: a YOLOv3 model reached an F1-score of 0.774 in clear weather but only 0.219 at night.

Previous studies have applied one-stage and two-stage detectors such as YOLO, SSD and Faster R-CNN to locate cracks and potholes (Abdelwahed et al., 2025; Botezatu et al., 2024; Mohan Prakash and Sriharipriya, 2022). However, these studies concentrate on detecting damage rather than grading its severity, and Abdelwahed et al. (2025) identify the lack of severity classification, and of a severity dataset, as an open need. Most public datasets are also collected in daylight and clear weather, and only one of those surveyed includes varied lighting and rain (Abdelwahed et al., 2025). Few studies test lightweight models on mobile or embedded platforms (Botezatu et al., 2024). There is limited research on grading pothole severity from vehicle-view images in a way that is tested under night-time and wet conditions and remains small enough for practical deployment.

As a result, road engineers cannot easily rank detected defects by urgency, which can delay repairs to the most hazardous damage while resources are spent on minor defects. Drivers and automated driving systems, meanwhile, cannot rely on detectors that degrade at night or in the rain.

This project therefore proposes PotholeGrade, an image classification system built with TensorFlow/Keras that grades pothole severity as minor, moderate or severe from dashcam-style images. A lightweight and a larger pretrained network will be compared on accuracy, F1-score, model size and inference time, and tested on night and wet-weather images, with the best model delivered as an interactive Gradio tool to help engineers prioritise repairs.
# 3. Aim and Objectives
**Aim:** To develop an AI-based image classifier that grades pothole severity from dashcam-style images for road maintenance engineers, in order to support repair prioritisation, and to test its robustness in night-time and wet-weather conditions.

**Objectives:**
1. To review at least 10 academic studies on road damage detection, severity assessment and low-light robustness to confirm the research gap (by Week 8).
2. To assemble a dataset of at least 1,000 pothole images from RDD2022 (target 300 or more per severity class), labelled minor, moderate or severe using a documented rule based on annotation area, with licence and privacy checked and the labels verified against a manual review of 50 images (by Week 9).
3. To fine-tune and compare two pretrained CNNs (MobileNetV2 and ResNet-50) in TensorFlow/Keras, evaluating them on a held-out test set with accuracy, macro F1-score, confusion matrix, model size and inference time, targeting a macro F1-score of at least 0.70 (by Week 11).
4. To test the best model on at least 200 night or wet-weather images from a separate dataset and report the change in F1-score relative to the daytime test set (by Week 12).
5. To build a Gradio prototype that returns a severity grade for an uploaded image and test it with at least 5 users (by Week 13).
6. To assess ethical issues (dataset bias, label validity, privacy, misuse) and document them in the R&D document (by Week 13).
# 4. Dataset(s)
## 4.1 Dataset Description
**Table 1: Dataset description**

| **Field**               | **RDD2022 (training, validation, test)**                                                                                                                              | **Slovakia pothole dataset (robustness test)**                                                                                       |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Dataset name            | Road Damage Dataset 2022 (RDD2022)                                                                                                                                    | Slovakia pothole dataset                                                                                                             |
| Source and link         | GitHub: github.com/sekilab/RoadDamageDetector                                                                                                                         | figshare: https://doi.org/10.6084/m9.figshare.21214400.v3                                                                            |
| Creator and year        | [Confirm from the RDD2022 dataset paper once read]                                                                                                                    | [Confirm creator and year on the figshare record]                                                                                    |
| Size                    | 47,420 images and 55,007 annotated instances from six countries; potholes are 6,544 instances                                                                         | 2,099 images with 3,591 pothole instances                                                                                            |
| Format                  | Images with Pascal VOC annotations; resolutions from 512 × 512 to 4040 × 2035 pixels [confirm image format]                                                           | 1920 × 1080 pixel images [confirm annotation format]                                                                                 |
| Classes / labels        | Four damage classes (longitudinal, transverse and alligator cracks, potholes); this project uses potholes only, with derived severity labels: minor, moderate, severe | Pothole; captured in clear weather, sunset, evening, night and rain                                                                  |
| Licence                 | [Verify on the repository]                                                                                                                                            | [Verify on the figshare record]                                                                                                      |
| Personal data / consent | Faces and licence plates blurred after visual inspection (Abdelwahed et al., 2025)                                                                                    | No privacy measures reported (Abdelwahed et al., 2025); images will be inspected and any visible faces or plates blurred or excluded |
| Possible bias           | Mostly daytime and clear weather; potholes are the least represented class; no UAE roads; severity labels are a proxy based on annotation size                        | Single country and small; severity labels derived with the same rule; night and rain subsets may be small                            |
## 4.2 Justification and Ethics
RDD2022 is a large, multi-country benchmark with pothole annotations, so severity labels can be derived from annotation area relative to image size without manual labelling at scale. The Slovakia dataset is the one surveyed dataset that includes night and rain, which makes it a suitable test of robustness (Abdelwahed et al., 2025). Images will be resized and normalised, then split into stratified training, validation and test sets, with the Slovakia images held out entirely for testing. Dataset licences will be confirmed before use, no images will be scraped from other sources, and privacy will be checked as set out in Table 1. The derived severity rule and its limits will be documented.
# 5. Literature Review
## 5.1 Review of Base Papers
Detection models and real-time performance. Both surveys describe a trade-off in road damage detection: one-stage detectors such as YOLO and SSD favour speed, while two-stage detectors such as Faster R-CNN localise damage more precisely at higher computational cost (Abdelwahed et al., 2025; Botezatu et al., 2024). Mohan Prakash and Sriharipriya (2022) illustrate the lightweight end of this trade-off: their YOLOX-nano model reached an average precision of 85.6% on a 665-image pothole dataset at only 7.22 MB, although its inference was slower than YOLOv5s. Their comparison models were not trained under equal conditions, so the ranking should be read cautiously.

Datasets and conditions. Both surveys show that the field relies heavily on the RDD datasets, and Abdelwahed et al. (2025) add that most images were taken in daylight and clear weather. They report that performance collapses at night, with one model's F1-score falling from 0.774 in clear weather to 0.219, and that only one surveyed dataset includes varied lighting and rain. They also conclude that current systems lack severity classification and recommend a severity dataset so that maintenance can be prioritised.

Maintenance planning and deployment. Adeniran-Bakare et al. (2025) approach the problem from the infrastructure side, proposing embedded sensors, MQTT communication and classical classifiers (SVM and k-NN) for proactive maintenance. Their reported accuracy above 99% comes from a case study of earlier work rather than a field deployment, and the framework requires sensor infrastructure. Botezatu et al. (2024) observe that testing on mobile or embedded hardware is rare in the road damage literature.

Taken together, the papers show mature detection methods, a data bias towards ideal conditions, and little attention to how damage is graded or how models run on constrained hardware. These gaps motivate a project that grades severity rather than only detecting presence, and that reports speed and size alongside accuracy. Further studies on severity assessment and low-light detection will be added as the remaining base papers are read.
## 5.2 Literature Matrix

**Table 2: Literature matrix of base papers**

|No.|Citation (Author, Year)|Aim|Dataset|Technique / Model|Key Result|Limitation / Future Work|Relevance|
|---|---|---|---|---|---|---|---|
|1|Mohan Prakash and Sriharipriya (2022)|Train and analyse YOLOX for automatic pothole detection|Roboflow public pothole dataset (665 images, one class, Pascal VOC converted to COCO format)|YOLOX-nano (anchor-free, one-stage object detection)|AP 85.6% (COCO AP@[0.50:0.95]), model size 7.22 MB; outperformed YOLOv5s, YOLOv4-tiny and YOLOv3 variants in the authors' comparison|Inference slower (0.038 s) than YOLOv5s (0.009 s); potholes only, cracks not addressed; small dataset with mixed camera angles; compared models not trained under equal conditions; suggests dashcam-view data and severity estimation|Shows a lightweight CNN detector can find potholes; small model size suits mobile use, but results come from a small dataset so should be interpreted cautiously|
|2|Adeniran-Bakare et al. (2025)|Propose a proactive road maintenance framework combining IoT sensors, MQTT communication and machine learning|Case study results from Jain et al. (2021); proposed 50 km sensor deployment (not field-tested)|SVM (linear, polynomial), k-NN, Arduino, MQTT, AI camera|In the case study, linear SVM and k-NN (k=2) reached CCR of about 99%; polynomial SVM dropped as degree increased|Proposed system not deployed or validated in the field; relies on reported results of earlier work; requires sensor infrastructure; sensor-spacing recommendations vary within the paper|Represents the infrastructure-monitoring side (maintenance planning for engineers) compared with vehicle-based detection|
|3|Abdelwahed et al. (2025)|Survey real-time road damage detection models and datasets, comparing accuracy, complexity and inference rate|RDD2018, RDD2020, RDD2022, UAV-PDD2023, Kaggle, Stellenbosch, EGY_PDD, Slovakia pothole datasets|YOLO (v1 to v12), R-CNN family, SSD, attention modules (CBAM, CA)|YOLO gives the best speed and accuracy balance; CRDDC2022 winning ensemble F1 0.77; F1 on one dataset fell from 0.774 in clear conditions to 0.219 at night|Datasets mostly daytime, clear weather and region-specific; poor night performance; class imbalance; no severity classification; 3D data and sensor fusion recommended|Evidence for the daytime-bias and missing-severity gaps; guides model and dataset choice|
|4|Botezatu et al. (2024)|Review deep learning for road damage detection and road surface classification in autonomous driving|RDD2018, RDD2020, RDD2022 and several national custom datasets (Table 3 of the paper)|One-stage (YOLO, SSD), two-stage (Faster R-CNN), CNN classifiers|One-stage detectors favoured for real-time use, two-stage for localisation accuracy; ensembles of YOLO and Faster R-CNN reached F1 0.77 on RDD2022 (reported from another study)|Few studies test on mobile or embedded platforms; suggests integrating damage detection with surface classification and weather data; semantic segmentation proposed for future work|Supports the deployment gap and the integration gap; broad overview of datasets and metrics|
|5||||||||
|6||||||||
|7||||||||
|8||||||||
|9||||||||
|10||||||||
## 5.3 Research Gap
The four papers reviewed so far show mature detection methods but three unresolved problems. First, they detect damage without grading its severity, which Abdelwahed et al. (2025) identify as a missing capability for maintenance prioritisation. Second, datasets and models are tuned to daytime, clear-weather conditions, with performance dropping sharply at night (Abdelwahed et al., 2025). Third, testing on lightweight or mobile hardware is rare (Botezatu et al., 2024). This project addresses these by grading pothole severity, testing night and wet-weather robustness, and reporting model size and inference time alongside accuracy.
# 6. Proposed Approach
The workflow has six stages. First, pothole images are obtained from RDD2022, with a separate night and wet-weather set held out for testing. Second, minor, moderate and severe labels are derived from the relative area of each pothole annotation and checked against a manual review of 50 images. Third, images are resized, normalised and split into stratified training, validation and test sets. Fourth, MobileNetV2 and ResNet-50 are fine-tuned with transfer learning in TensorFlow/Keras. Fifth, models are evaluated with accuracy, macro F1-score, a confusion matrix, model size and inference time, and the best model is tested on the night and wet-weather images. Finally, the best model is deployed in a Gradio app that returns a severity grade for an uploaded image.
# 7. Ethical Considerations
Dataset bias is the main risk: public road datasets are mostly daytime and from other countries, so results may not transfer to UAE roads, and this limitation will be stated openly. Severity labels derived from annotation size are a proxy affected by camera distance, so they will be checked manually and documented in a datasheet [CITE once read: Gebru et al., 2021]. Privacy will be protected by checking images for faces and licence plates and by following dataset licences. Because an incorrect grade could misdirect maintenance, the tool will be presented as decision support, with engineers keeping the final judgement, and not as an automated or safety-critical system.
# 8. Alignment with Unit Learning Objectives

**Table 3: How this project addresses the unit learning objectives**

|**Unit learning objective**|**How my project will evidence it**|
|---|---|
|LO1 – Demonstrate detailed knowledge of contexts, concepts, technologies, skills and processes in the creation of a defined project that uses cutting-edge AI processes|Literature review of road damage detection and severity assessment, a research gap on severity grading and low-light robustness, and the choice of image classification with transfer learning|
|LO2 – Demonstrate an understanding of a range of programming skills and workflows and present work in a professional manner appropriate to the audience and context|A commented Python/TensorFlow/Keras workflow in Colab, a Gradio prototype for engineers, and accurate Harvard referencing|
|LO3 – Create a body of work that demonstrates a consistent, refined and ethical application of appropriate advanced programming and machine learning processes|A comparison of a lightweight and a larger CNN on accuracy, macro F1-score, model size and inference time; robustness testing at night and in rain; a documented labelling rule, with licence, privacy and bias checks|
# References
Abdelwahed, S.H., Sharobim, B.K., Wasfey, B. and Said, L.A. (2025) 'Advancements in real-time road damage detection: a comprehensive survey of methodologies and datasets', _Journal of Real-Time Image Processing_, 22, article 137. Available at: https://doi.org/10.1007/s11554-025-01683-1 (Accessed: 25 November 2026).

Adeniran-Bakare, S.M., Fakoyede, P.D., Enabulele, E.C. and Abdulmajid, I. (2025) 'Civil engineering smart cities: road maintenance with a data-driven approach of machine learning and IoT', _Discover Internet of Things_, 5, article 98. Available at: https://doi.org/10.1007/s43926-025-00198-2 (Accessed: 25 November 2026).

Botezatu, A.-P., Burlacu, A. and Orhei, C. (2024) 'A review of deep learning advancements in road analysis for autonomous driving', _Applied Sciences_, 14(11), article 4705. Available at: https://doi.org/10.3390/app14114705 (Accessed: 25 November 2026).

Mohan Prakash, B. and Sriharipriya, K.C. (2022) 'Enhanced pothole detection system using YOLOX algorithm', _Autonomous Intelligent Systems_, 2, article 22. Available at: https://doi.org/10.1007/s43684-022-00037-z (Accessed: 25 November 2026).
# Declaration of Academic Integrity and AI Use
I confirm that this work is my own, that all sources are acknowledged using Harvard referencing, and that I have opened and read every paper listed in my references.

**AI tools used (if any):** Claude (Anthropic) – used to cross-check the draft against the assignment guide and the four papers, and to help redraft and edit the wording. [Edit to match how you actually used it.]

**Signature:** [Type your name] **Date:** [DD/MM/YYYY]

---
## WORKING NOTES (delete before submitting)
### To resolve before submission
- [ ] Add a UAE source for the context (two `[TO CITE]` markers: section 1.1 and section 2)
- [ ] Confirm with the tutor how the creative-angle requirement applies to civil engineering, and that the domain is approved
- [ ] Find the remaining 6 base papers (7+ peer-reviewed, 5+ from 2021 or later in total):
    - [ ] RDD2022 dataset paper (open it, then fill creator/year in Table 1)
    - [ ] Pothole or pavement severity assessment (civil engineering severity standards)
    - [ ] Night-time or adverse-weather road damage detection
    - [ ] Lightweight or mobile models for road damage (MobileNet-style)
    - [ ] Transfer learning or ResNet (He et al., 2016, is in the guide's list; open it before citing)
    - [ ] Datasheets for datasets (Gebru et al., 2021, is in the guide's list; open it before citing)
- [ ] Verify dataset licences, creators, formats; confirm the Slovakia dataset has usable annotations and enough night/rain images (objective 4 assumes 200+)
- [ ] Confirm RDD2022 has 1,000+ pothole images (objective 2 assumes so)
- [ ] Check the week numbers against your unit timetable (taken from the guide's example)
- [ ] Update the word count, then delete these notes
### Paper notes
#### Enhanced pothole detection system using YOLOX algorithm
- Real-time pothole detection; lightweight YOLOX-nano (7.22 MB), higher accuracy than the compared YOLO models, but slower inference (0.038 s vs 0.009 s for YOLOv5s)
- Results come from a small single-class dataset (665 images); the authors themselves flag the 100% mAP@0.50 as surprising
#### Civil engineering smart cities road maintenance with a data-driven approach of machine learning and IoT
- Infrastructure-side monitoring with SVM and k-NN for long-term maintenance planning
- Proposed system is not field-deployed; results are drawn from a case study of earlier work
#### Advancements in real-time road damage detection: a comprehensive survey of methodologies and datasets
- Most datasets are daytime; reported F1 on one dataset: 0.774 clear, 0.562 rain, 0.219 night
- No severity classification in current systems; sensor fusion suggested
#### A Review of Deep Learning Advancements in Road Analysis for Autonomous Driving
- Few studies test on mobile or embedded hardware (the review suggests limited access to resources and deployment complexity as reasons)
- Integration of road damage detection and surface classification suggested as future work
- My own inference (not stated by the paper): anticipation may be just as important as detection
### Ideas parked for future work
- Sensor fusion (camera + LiDAR) for difficult conditions
- Sharing damage information between vehicles and infrastructure systems
- Unifying real-time detection with infrastructure monitoring
- ONNX or TFLite export for on-device speed tests (stretch goal, not promised in objectives)