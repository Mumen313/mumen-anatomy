// Physics – Part 3: light and radiation (chapters 12–20). Own text.
import { F, T } from './helpers.mjs';
export default [
{
  slug: 'geometrical-optics-endoscope', part: 'Light and optics', short: 'Light, photometry & endoscope', icon: '🔦', title: 'Light, photometry, refraction and the endoscope',
  lead: 'Why can a doctor look around a corner into the stomach? Because light, sent at the right angle into a thin glass fibre, cannot get out again. This chapter leads you step by step to that trick.',
  s: [
    ['Light is an electromagnetic wave', `<p>Light is a <b>transverse electromagnetic wave</b>. The electric vector E and the magnetic vector B swing perpendicular to each other and to the direction of travel. In a vacuum its speed is <b>c ≈ 3 · 10⁸ m/s</b>, the highest speed there is. In matter it is slower. The human eye sees only a narrow window of the spectrum: <b>380 nm (violet) to 760 nm (red)</b>.</p>`],
    ['Radiometry and photometry', `${T(['', 'Radiometry', 'Photometry'], [['Measures', 'the energy of all electromagnetic radiation', 'light <b>as the human eye perceives it</b>'], ['Detectors', 'non-selective: thermocouple, bolometer', 'selective: eye, selenium photocell']])}
<p>The <b>radiant flux</b> is the energy of the radiation per unit of time, in watts. When we weigh it with the sensitivity of the eye, we get the photometric quantities:</p>
${T(['Quantity', 'Question it answers', 'Unit'], [['Luminous flux Φ', 'How much visible light leaves the source?', 'lumen (lm)'], ['Luminous intensity I = dΦ/dΩ', 'How much goes in one direction (per solid angle)?', 'candela (cd)'], ['Illuminance E = dΦ/dS', 'How much falls <b>on</b> a surface?', 'lux (lx)'], ['Luminance L', 'How bright does the surface look to me?', 'cd/m² (nit)']])}
<p>Illuminance is what falls on the operating table; <b>luminance</b> is what comes back to the surgeon. It is the only photometric quantity that the eye perceives directly.</p>
${F('E = I · cos α / R²', 'Lambert’s law: strongest when the light falls perpendicularly (α = 0); at double distance only one quarter is left')}`],
    ['Reflection and refraction', `<p>In <b>reflection</b> the light stays in the same medium. The incident ray, the reflected ray and the normal lie in one plane, and <b>the angle of reflection equals the angle of incidence</b>. The reflection coefficient is the reflected flux divided by the incident flux. A smooth surface reflects in one direction (<b>specular</b>), a rough one in all directions (<b>diffuse</b>); the coefficient of a matt surface is called <b>albedo</b>.</p>
<p>When light enters another medium, its speed and direction change. This is <b>refraction</b>. The <b>absolute refractive index n = c / v</b> tells how many times slower the light is than in a vacuum. The medium with the larger n is <b>optically denser</b>.</p>
${F('sin α / sin β = n₂ / n₁ = v₁ / v₂', 'Snell’s law: into a denser medium the ray bends towards the normal')}`],
    ['Total internal reflection', `{{fig:tir|From a dense to a less dense medium: refraction, critical angle, total reflection.}}
<p>Now send the light from the <b>denser to the less dense</b> medium. The ray bends away from the normal. If you make the angle larger, at one point the refracted ray runs along the surface (90°). This is the <b>critical angle: sin θ<sub>c</sub> = n₂ / n₁</b>. For every larger angle there is no refracted ray any more: <b>100 % of the light is reflected</b>. This is total internal reflection. Remember both conditions: from dense to less dense, and an angle larger than the critical angle.</p>`],
    ['The endoscope', `{{fig:fibre|An optical fibre: the core has the higher refractive index.}}
<p>An <b>optical fibre</b> has a <b>core with a higher refractive index</b> and a <b>cladding with a lower one</b>. Light that enters the core hits the border at large angles, is totally reflected again and again and follows every bend. An endoscope has two bundles: one brings light in, the other brings the image out. The <b>number of fibres decides the resolution</b>. It also has an air/water channel to widen the cavity and clean the lens, and a working channel for instruments.</p>
<p>Names tell the place: <b>gastroscope</b> (stomach), <b>bronchoscope</b> (airways), <b>thoracoscope</b> (chest), <b>laparoscope</b> (abdomen and pelvis), <b>proctoscope</b> (rectum).</p>`],
  ],
  keys: ['Visible light: 380–760 nm. Light is a transverse electromagnetic wave; it travels in matter and in free space.', 'Radiometry = all radiation, energy. Photometry = light as perceived by the eye.', 'Lumen (flux), candela (intensity), lux (illuminance), cd/m² (luminance – what the eye sees).', 'Lambert: E = I·cos α / R².', 'n = c/v. Snell: sin α / sin β = n₂/n₁ = v₁/v₂.', 'Total reflection: from denser to less dense medium and angle &gt; critical angle; sin θ<sub>c</sub> = n₂/n₁.', 'Fibre: core n larger than cladding n.'],
  oral: [
    ['Explain total internal reflection and its use in the endoscope.', 'When light goes from an optically denser to a less dense medium it is refracted away from the normal. At the critical angle, with sin θc = n2/n1, the refracted ray runs along the surface. At larger angles there is no refracted ray and all the light is reflected. In an optical fibre the core has a higher refractive index than the cladding, so the light is totally reflected many times and follows the bends of the fibre. An endoscope uses one bundle to bring light into the cavity and another to bring the image out.', ['denser → less dense', 'critical angle, sin θc = n2/n1', '100 % reflected', 'core n > cladding n', 'light bundle and image bundle']],
    ['Compare radiometry and photometry and name the photometric quantities.', 'Radiometry measures the energy of all electromagnetic radiation with non-selective detectors such as thermocouples and bolometers; the radiant flux is given in watts. Photometry measures light as it is perceived by the human eye with selective detectors. Its quantities are the luminous flux in lumen, the luminous intensity in candela, the illuminance in lux and the luminance in candela per square metre. Illuminance is the light falling on a surface; luminance is the light coming from the surface to the eye.', ['all radiation versus eye', 'non-selective / selective detectors', 'lumen, candela, lux', 'luminance cd/m²', 'illuminance versus luminance']],
    ['State the laws of reflection and refraction.', 'In reflection light stays in the same medium; the incident ray, the reflected ray and the normal lie in one plane, and the angle of reflection equals the angle of incidence. In refraction light passes into another medium and changes its speed and direction. Snell’s law says sin α / sin β = n2/n1 = v1/v2. The absolute refractive index is n = c/v. The medium with the larger index is optically denser, and light entering it bends towards the normal.', ['one plane, equal angles', 'speed and direction change', 'Snell’s law', 'n = c/v', 'denser = towards the normal']],
  ],
  mcq: [
    ['The human eye responds to wavelengths from', '380 to 760 nm', '380 to 760 mm', '380 to 760 pm', 'Watch the unit: nanometres.'],
    ['Electromagnetic waves travel', 'in material media and in free space', 'in free space only', 'in material media only', 'Unlike sound, light needs no medium.'],
    ['Photometry measures', 'light as perceived by the human eye', 'all electromagnetic radiation', 'only invisible radiation', 'All radiation is the job of radiometry.'],
    ['The unit of illuminance is', 'lux', 'lumen', 'candela', 'Lumen = flux, candela = intensity.'],
    ['Which photometric quantity does the eye perceive directly?', 'luminance', 'illuminance', 'luminous flux', 'Luminance is the light that comes from the surface to the eye.'],
    ['The distance from a lamp is doubled. The illuminance becomes', 'one quarter', 'one half', 'one eighth', 'E ~ 1/R².'],
    ['The absolute refractive index of a medium is', 'speed in vacuum divided by speed in the medium', 'speed in the medium divided by speed in vacuum', 'the product of both speeds', 'n = c/v, so n is never below 1 here.'],
    ['Light goes from air into glass. The ray bends', 'towards the normal', 'away from the normal', 'not at all', 'Glass is optically denser.'],
    ['Total internal reflection is possible only when light goes', 'from the denser to the less dense medium', 'from the less dense to the denser medium', 'from vacuum into matter', 'And the angle must be larger than the critical angle.'],
    ['In an optical fibre the core has', 'a higher refractive index than the cladding', 'a lower refractive index than the cladding', 'the same refractive index as the cladding', 'Otherwise the light would leave the core.'],
    ['Which endoscope is used for the abdomen and pelvis?', 'laparoscope', 'bronchoscope', 'thoracoscope', 'Bronchoscope: airways. Thoracoscope: chest cavity.'],
  ],
  facts: [
    ['Formula: Snell’s law', 'sin α / sin β = n₂ / n₁ = v₁ / v₂'], ['Formula: critical angle', 'sin θ<sub>c</sub> = n₂ / n₁'], ['Formula: Lambert’s law', 'E = I · cos α / R²'], ['Units: luminous flux, intensity, illuminance, luminance', 'lumen, candela, lux, cd/m²'],
    ['Speed of light in a vacuum', '3 · 10⁸ m/s'], ['Definition: albedo', 'The diffuse reflection coefficient of a matt surface.'], ['What decides the resolution of a fibre endoscope?', 'The number of fibres in the image bundle.'], ['Examples of non-selective detectors', 'thermocouple, bolometer'],
  ],
  why: [
    ['Why does the light not leave a bent optical fibre?', 'It hits the border core–cladding at angles <b>larger than the critical angle</b>, so it is totally reflected every time.'],
    ['Why is the operating lamp placed directly above the wound?', 'By E = I·cos α/R² the light is strongest when it falls <b>perpendicularly</b> and from a short distance.'],
  ],
},
{
  slug: 'lenses-eye', part: 'Light and optics', short: 'Lenses & the eye', icon: '👁️', title: 'Lenses, their errors and the optics of the eye',
  lead: 'The eye is a camera with a lens that changes its own shape. If you know what a converging and a diverging lens do, you can correct short sight and long sight yourself.',
  s: [
    ['Lenses', `<p>A <b>lens</b> is a transparent body with a refractive index different from its surroundings and at least one curved surface. A <b>converging</b> (positive) lens brings rays together; a <b>diverging</b> (negative) lens spreads them. Rays that come parallel to the axis meet in the <b>focus F</b>; its distance from the optical centre is the <b>focal length f</b>.</p>
${F('k = 1 / f &nbsp;&nbsp;&nbsp; 1/f = 1/a + 1/b', 'optical power in dioptres (D), f in metres; a = object distance, b = image distance')}
<p>The optical power depends on the curvature of the surfaces and on the refractive indices of the lens and the medium around it. Thin lenses close together simply add up: k = k₁ + k₂ + … By shape, lenses are spherical, cylindrical (they focus onto a line), toric (sphero-cylindrical) or aspheric.</p>`],
    ['Aberrations: errors of the image', `${T(['Error', 'What goes wrong', 'Correction'], [['Spherical', 'rays far from the axis bend more than central rays → blurred spot', 'compound or aspheric lenses, diaphragm'], ['Chromatic', 'each colour has another focal length → coloured spot', 'achromats'], ['Coma', 'points outside the axis look like a comet', 'aplanats, aspheric surfaces'], ['Distortion', 'magnification changes with the distance from the axis: barrel or pincushion', 'compound lenses, software'], ['Field curvature', 'a flat object is not imaged on a flat plane', 'compound lenses (aplanats)'], ['Astigmatism', 'two perpendicular planes have different focal lengths → line or ellipse', 'anastigmats (cylindrical surfaces)']])}
<p>The eye has these errors too, but we hardly notice them. The <b>pupil</b> stops the outer rays, so spherical aberration appears only in the dark. The retina is little sensitive to extreme red and violet, which hides the chromatic aberration. The <b>brain</b> corrects distortion and field curvature.</p>`],
    ['The eye as an optical system', `<p>Four media refract the light: <b>cornea, aqueous humour, lens, vitreous humour</b>. Together they have <b>60 D when we look far away and up to 74 D when we look near</b>. The image on the retina is <b>real, inverted and smaller</b> than the object. The pressure of the aqueous humour is about 2.7 kPa (20 mmHg) above atmospheric pressure.</p>
<p><b>Accommodation</b> means increasing the optical power to see near objects: the <b>ciliary muscle contracts</b> and the elastic lens becomes rounder. The nearest distance we can force is 10–12 cm; the comfortable <b>normal near point is 25 cm</b>. With age the lens loses elasticity and the near point moves away.</p>`],
    ['Rods, cones and sharpness', `${T(['', 'Rods', 'Cones'], [['Number', 'about 130 million', 'about 7 million'], ['Place', 'periphery of the retina', 'centre (fovea)'], ['Light', 'dim light, very sensitive', 'normal light'], ['Colour', 'no', 'three types: blue, green, red range']])}
<p><b>Brightness</b> depends on the illuminance of the retina, <b>colour</b> on the frequency of the light. Only about 10 % of the light that hits the cornea reaches the receptors. After 45 minutes in the dark the eye is fully adapted and can detect about <b>4 · 10⁻¹⁷ W, roughly 100 photons per second</b>.</p>
<p>The <b>angle of sight</b> decides how large the image on the retina is. Two points are seen separately if they fall on different receptors. The <b>angular resolution limit of a normal eye is 1 arc minute</b>. For comfortable viewing at 25 cm, count with 0.15–0.30 mm.</p>`],
    ['Refractive defects', `{{fig:ametropia|Short sight and long sight and the lens that corrects them.}}
${T(['Defect', 'Where is the focus?', 'Cause', 'Correction'], [['Myopia (short sight)', '<b>in front of</b> the retina', 'eyeball too long or optical power too large', '<b>diverging</b> (−) lens'], ['Hyperopia (long sight)', '<b>behind</b> the retina', 'eyeball too short or optical power too small', '<b>converging</b> (+) lens'], ['Astigmatism', 'no single focus', 'cornea is not spherical', '<b>toric</b> (sphero-cylindrical) lens with the right axis']])}`],
  ],
  keys: ['k = 1/f in dioptres; converging +, diverging −. Powers of thin lenses add up.', 'Spherical aberration: outer rays bend more. Chromatic: focal length depends on colour.', 'Refracting media of the eye: cornea, aqueous humour, lens, vitreous humour; 60–74 D.', 'Image on the retina: real, inverted, diminished.', 'Accommodation: ciliary muscle contracts → more power. Normal near point 25 cm.', 'Rods 130 million, dim light, periphery; cones 7 million, colour, fovea.', 'Myopia: focus in front, diverging lens. Hyperopia: focus behind, converging lens. Astigmatism: toric lens.', 'Resolution limit of the eye: 1 arc minute.'],
  oral: [
    ['Describe the optical system of the eye and accommodation.', 'The optical system of the eye consists of four refracting media: cornea, aqueous humour, lens and vitreous humour. Its optical power is about 60 dioptres for distant objects and up to 74 for near ones. The image on the retina is real, inverted and diminished. Accommodation is the increase of the optical power of the lens by contraction of the ciliary muscle to focus near objects. The normal near point is 25 cm and moves away with age because the lens loses elasticity.', ['four media', '60–74 D', 'real, inverted, diminished', 'ciliary muscle contracts, power rises', 'near point 25 cm, age']],
    ['Explain myopia, hyperopia and astigmatism and their correction.', 'In myopia the image is focused in front of the retina because the eyeball is too long or the optical power too large; it is corrected with a diverging, negative lens. In hyperopia the image is focused behind the retina because the eyeball is too short or the power too small; it is corrected with a converging, positive lens. In astigmatism the cornea is not spherical, so different planes have different foci and the image is distorted; it is corrected with a toric, sphero-cylindrical lens of the right power and orientation.', ['myopia: in front, long eye', 'diverging lens', 'hyperopia: behind, short eye', 'converging lens', 'astigmatism: cornea, toric lens']],
    ['Which aberrations of lenses do you know?', 'An aberration is an imperfection of the image. In spherical aberration rays far from the axis are refracted more than central rays and a point becomes a blurred spot. In chromatic aberration the focal length depends on the colour. Others are coma, distortion, field curvature and astigmatism. They are corrected by compound lenses, aspheric surfaces and diaphragms. In the eye the pupil limits the spherical aberration and the brain corrects distortion and field curvature.', ['definition', 'spherical', 'chromatic', 'coma, distortion, field curvature, astigmatism', 'corrections']],
  ],
  mcq: [
    ['A lens has a focal length of 0.5 m. Its optical power is', '2 D', '0.5 D', '5 D', 'k = 1/f = 1/0.5.'],
    ['Chromatic aberration means that', 'rays of different colour have different focal lengths', 'outer rays are refracted more than central ones', 'a flat object gives a curved image', 'The second is spherical aberration, the third field curvature.'],
    ['In spherical aberration', 'rays far from the axis are refracted more than central rays', 'central rays are refracted more than outer rays', 'the image has coloured edges', 'A diaphragm helps because it stops the outer rays.'],
    ['The image on the retina is', 'real, inverted and diminished', 'virtual, upright and enlarged', 'real, upright and diminished', 'The brain turns it round.'],
    ['During accommodation to a near object', 'the ciliary muscle contracts and the optical power rises', 'the ciliary muscle relaxes and the optical power rises', 'the ciliary muscle contracts and the optical power falls', 'The lens becomes rounder.'],
    ['The standard normal near point of the eye is at', '25 cm', '10 cm', '50 cm', '10–12 cm is the shortest distance that can be forced.'],
    ['In myopia the image is formed', 'in front of the retina', 'behind the retina', 'on the retina', 'Corrected with a diverging lens.'],
    ['Hyperopia is corrected with', 'a converging lens', 'a diverging lens', 'a cylindrical diverging lens', 'The eye has too little power, so we add some.'],
    ['Astigmatism of the eye is caused by', 'a non-spherical cornea', 'an eyeball that is too long', 'a pupil that is too wide', 'Corrected with a toric lens.'],
    ['Rods are', 'very sensitive and prevail at the periphery of the retina', 'little sensitive and concentrated in the fovea', 'responsible for colour vision', 'The cones do the other two jobs.'],
    ['The colour we see is determined by', 'the frequency of the light', 'the illuminance of the retina', 'the angle of sight', 'Illuminance gives the brightness.'],
    ['The angular resolution limit of the normal eye is about', '1 arc minute', '1 degree', '1 arc second', '1/60 of a degree.'],
  ],
  facts: [
    ['Formula: optical power', 'k = 1 / f, in dioptres'], ['Formula: thin lens', '1/f = 1/a + 1/b'], ['Optical power of the eye far and near', '60 D and up to 74 D'], ['Number of rods and cones', 'about 130 million and 7 million'], ['How long does full dark adaptation take?', 'about 45 minutes'], ['Smallest radiant flux the eye can detect', 'about 4 · 10⁻¹⁷ W (≈ 100 photons per second)'],
    ['Who hides the errors of the eye?', 'The pupil (spherical), the low sensitivity for red/violet (chromatic), the brain (distortion, field curvature).'], ['Intraocular pressure', 'about 2.7 kPa (20 mmHg)'],
  ],
  why: [
    ['Why does a short-sighted person need a minus lens?', 'The rays meet <b>too early</b>, in front of the retina. A diverging lens spreads them a little, and the focus moves back.'],
    ['Why do older people hold the newspaper far away?', 'The lens has lost elasticity and cannot get round enough, so the <b>near point moves away</b>.'],
    ['Why do we see no colours in the dark?', 'Only the <b>rods</b> are sensitive enough, and they cannot tell colours apart.'],
  ],
},
{
  slug: 'microscope', part: 'Light and optics', short: 'The microscope', icon: '🔬', title: 'The compound microscope: magnification and resolution',
  lead: 'Making something bigger is easy. Seeing more detail is hard. The most important idea of this chapter is that resolution, not magnification, decides what a microscope can show.',
  s: [
    ['Three systems', `<p>The compound microscope enlarges the <b>angle of sight</b> of small objects. The <b>mechanical system</b> (base, arm, stage, tube, turret, focus knobs) holds everything. The <b>illumination system</b> (lamp, collimator, condenser, diaphragms) gives the light the right intensity, diameter and convergence. The <b>observation system</b> is the <b>objective</b> and the <b>eyepiece</b>. The front lens of the objective gives the magnification, the others correct the errors. <b>The objective decides the quality of the image.</b></p>`],
    ['How the image is made', `{{fig:scope|Two steps: the objective makes a real image, the eyepiece a virtual one.}}
<p>The object lies <b>a little farther than the focal length</b> of the objective. The objective makes an intermediate image that is <b>enlarged, inverted and real</b>. This image lies just inside the focal length of the eyepiece, which works as a magnifying glass: its image is <b>enlarged, upright and virtual</b>. Together, what you see is <b>enlarged, inverted and virtual</b>.</p>
${F('W = W<sub>o</sub> · W<sub>e</sub> = (L / f<sub>o</sub>) · (a₀ / f<sub>e</sub>)', 'L = optical tube length, f<sub>o</sub>, f<sub>e</sub> = focal lengths, a₀ = 25 cm; the magnifications are multiplied')}`],
    ['Resolution: the real limit', `<p>Because of <b>diffraction</b> at the front lens, the image of a point is never a point but a small disk with rings. If two points are too close, their disks melt together. They count as separate if the distance of the centres is at least the radius of a disk. The <b>resolution limit δ</b> is the smallest distance between two points that are still imaged separately. The <b>resolving power</b> is 1/δ.</p>
${F('δ ≈ λ / A &nbsp;&nbsp;&nbsp; A = n · sin γ', 'λ = wavelength, A = numerical aperture, n = refractive index between object and objective, γ = half-angle of the light cone')}
<p>To see finer details, use a <b>larger numerical aperture</b> or a <b>shorter wavelength</b>. In air n = 1 and the angle reaches about 70°, so A stays below 1. <b>Immersion</b> objectives put water or oil between slide and objective; n becomes larger, A grows and the resolution improves.</p>
${T(['Objective', 'Numerical aperture', 'δ', 'Maximum useful magnification'], [['dry', '0.94', '0.30 µm', '500–1000'], ['water immersion', '1.25', '0.22 µm', '700–1400'], ['oil immersion', '1.43', '0.19 µm', '800–1600']])}
<p class="phx-n">The values in the table belong to Abbe’s exact form δ = λ / (2A) with green light.</p>`],
    ['Maximum useful magnification', `<p>The best magnification makes the smallest detail that the objective can resolve just large enough for the eye: <b>W<sub>max</sub> = δ<sub>eye</sub> / δ<sub>microscope</sub></b>. With less, the eye misses details that the objective has shown. With more, the image is only bigger and blurred, without new details: <b>empty magnification</b>. So choose the objective by its aperture and the eyepiece by its magnification.</p>`],
    ['Special methods', `${T(['Method', 'Idea'], [['Bright field', 'image from directly transmitted or reflected light'], ['Dark field', 'only <b>scattered</b> light reaches the eye; shows particles below the normal limit'], ['Phase contrast', 'turns invisible <b>phase</b> differences into <b>brightness</b>; for unstained, living cells'], ['Fluorescence', 'dyes absorb UV and emit visible light; needs UV-transparent optics and blocking filters'], ['Confocal laser scanning', 'a laser spot scans the object point by point; very high contrast'], ['Multiphoton', 'two or more infrared photons are absorbed together; looks up to 0.5 mm deep and harms cells less than UV'], ['Polarisation', 'crossed polarisers show ordered fibres (muscle, nerve, connective tissue)']])}`],
  ],
  keys: ['Objective image: enlarged, inverted, real. Eyepiece image: enlarged, upright, virtual. Microscope: enlarged, inverted, virtual.', 'W = W<sub>o</sub> · W<sub>e</sub> = L·a₀/(f<sub>o</sub>·f<sub>e</sub>).', 'Resolution limit δ ≈ λ/A; numerical aperture A = n·sin γ.', 'Better resolution: larger A (immersion) or shorter λ. It depends on the objective.', 'W<sub>max</sub> = δ<sub>eye</sub>/δ<sub>M</sub>; more is empty magnification.', 'Phase contrast: phase → brightness. Dark field: scattered light. Fluorescence: UV in, visible out.'],
  oral: [
    ['Explain how the image is formed in the compound microscope and give its magnification.', 'The object is placed slightly farther than the focal length of the objective. The objective gives an enlarged, inverted, real intermediate image, which lies just inside the focal length of the eyepiece. The eyepiece acts as a magnifying glass and gives an enlarged, upright, virtual image. The total image is enlarged, inverted and virtual. The magnification is the product of the two: W = Wo·We = (L/fo)(a0/fe).', ['object just beyond fo', 'intermediate: enlarged, inverted, real', 'eyepiece: enlarged, upright, virtual', 'total: enlarged, inverted, virtual', 'W = (L/fo)(a0/fe)']],
    ['What is resolution and how can it be improved?', 'The resolution limit δ is the smallest distance between two points of the object at which they are imaged separately; the resolving power is 1/δ. It is limited by the diffraction of light at the front lens of the objective. δ ≈ λ/A, where the numerical aperture is A = n sin γ. It can be improved with a shorter wavelength or a larger numerical aperture, for example with an immersion objective, where water or oil increases n. Magnification above the maximum useful value shows no more details.', ['definition of δ', 'diffraction', 'δ ≈ λ/A, A = n sin γ', 'shorter λ, larger A', 'immersion', 'maximum useful magnification']],
    ['Describe three special methods of light microscopy.', 'In dark-field microscopy only light scattered by the object forms the image, so very small particles become visible. In phase-contrast microscopy phase differences, which the eye cannot see, are changed into differences of brightness; it is used for unstained, low-contrast objects. In fluorescence microscopy the object is stained with dyes that absorb ultraviolet and emit visible light. In confocal laser scanning microscopy a focused laser spot scans the object point by point and gives high contrast.', ['dark field: scattered light', 'phase contrast: phase → intensity', 'fluorescence: UV → visible', 'confocal / multiphoton']],
  ],
  mcq: [
    ['The intermediate image made by the objective is', 'enlarged, inverted and real', 'enlarged, upright and virtual', 'diminished, inverted and real', 'Upright and virtual is the image of the eyepiece.'],
    ['The final image of the microscope is', 'enlarged, inverted and virtual', 'enlarged, upright and real', 'enlarged, inverted and real', 'Inverted compared with the object.'],
    ['Objective 40×, eyepiece 10×. The total magnification is', '400×', '50×', '4×', 'The magnifications are multiplied.'],
    ['The quality of the microscope image is decided mainly by', 'the objective', 'the eyepiece', 'the lamp', 'What the objective does not resolve, the eyepiece cannot add.'],
    ['The resolution limit is the', 'smallest distance between two points that are imaged separately', 'largest distance between two points in the image', 'magnification of the objective', 'The smaller it is, the better.'],
    ['The numerical aperture is', 'n · sin γ', 'n / sin γ', 'λ / n', 'n = refractive index of the medium, γ = half-angle of the cone.'],
    ['The resolution limit becomes smaller with', 'a larger numerical aperture', 'a longer wavelength', 'a stronger eyepiece', 'δ ≈ λ/A.'],
    ['Why is immersion oil used?', 'it increases the refractive index and the numerical aperture', 'it increases the wavelength of the light', 'it protects the slide from heat', 'Larger A → smaller δ.'],
    ['Magnification above the maximum useful value', 'shows no new details', 'shows finer details', 'improves the resolving power', 'It is called empty magnification.'],
    ['Phase-contrast microscopy changes', 'phase differences into brightness differences', 'UV light into visible light', 'scattered light into colour', 'The eye cannot see phase.'],
    ['In dark-field microscopy the image is formed by', 'scattered light', 'directly transmitted light', 'emitted fluorescence', 'The background stays dark.'],
    ['Multiphoton microscopy excites fluorescence with', 'infrared photons absorbed together', 'single UV photons', 'X-ray photons', 'So it reaches deeper and is gentler than UV.'],
  ],
  facts: [
    ['Formula: magnification of the microscope', 'W = (L / f<sub>o</sub>) · (a₀ / f<sub>e</sub>)'], ['Formula: resolution limit', 'δ ≈ λ / A'], ['Formula: numerical aperture', 'A = n · sin γ'], ['Formula: maximum useful magnification', 'W<sub>max</sub> = δ<sub>eye</sub> / δ<sub>microscope</sub>'],
    ['Three systems of the microscope', 'mechanical, illumination, observation'], ['Resolution limit of a dry and an oil objective', 'about 0.3 µm and 0.19 µm'], ['Parts of the illumination system', 'lamp, collimator, condenser, diaphragms'],
  ],
  why: [
    ['Why can we not see a virus with a better eyepiece?', 'The limit is <b>diffraction</b> at the objective (δ ≈ λ/A). The eyepiece only enlarges what the objective has resolved.'],
    ['Why does blue light show finer details than red light?', 'Its <b>wavelength is shorter</b>, and δ is proportional to λ.'],
  ],
},
{
  slug: 'polarised-light', part: 'Light and optics', short: 'Polarised light', icon: '🕶️', title: 'Polarised light and optical activity',
  lead: 'Light can swing in all planes or in only one. Sugar can turn this plane – and the angle tells you how much sugar is in the solution.',
  s: [
    ['Three states of light', `{{fig:polar|Natural, partially polarised and linearly polarised light, seen from the front.}}
<p>The <b>light vector</b> is the electric vector E. The <b>polarisation plane</b> is formed by E and the direction of the light. In <b>natural light</b> (Sun, lamp) many atoms emit independently and <b>all planes are equally probable</b>. In <b>linearly polarised</b> light all photons swing in the <b>same plane</b>. <b>Partially polarised</b> light is a mixture of the two, with one preferred plane. The human eye cannot see the difference; some insects can.</p>`],
    ['How to polarise light', `<p><b>1. Reflection and refraction.</b> At the surface of a dielectric both beams become partially polarised, in perpendicular planes: the reflected beam normal to the plane of incidence, the refracted beam in it. At <b>Brewster’s angle</b> the reflected beam is <b>completely</b> polarised:</p>
${F('tan θ<sub>B</sub> = n₂ / n₁', 'Brewster’s angle; the refracted beam stays only partially polarised')}
<p><b>2. Birefringence.</b> In <b>optically anisotropic</b> crystals one beam is split into two. The <b>ordinary ray (o)</b> obeys the normal law of refraction and has the same speed in all directions. The <b>extraordinary ray (e)</b> has a speed that depends on the direction. So the two rays have <b>different speeds, perpendicular polarisations and different directions</b>. If natural light enters, both have the same intensity.</p>
<p><b>3. Dichroism.</b> A dichroic crystal <b>absorbs the ordinary ray</b> completely; only the e-ray leaves. A <b>polariser</b> uses birefringence or dichroism to turn natural into linearly polarised light.</p>`],
    ['Optical activity', `<p>Some substances <b>rotate the polarisation plane</b>: sugars, amino acids, antibiotics. Seen <b>against the beam</b>, <b>dextrorotatory (D)</b> substances turn it to the right and <b>laevorotatory (L)</b> ones to the left. An equal mixture of both does not rotate.</p>
${F('α = [α] · c · d', 'angle of rotation = specific rotation × concentration × path length')}
<p>The specific rotation [α] is typical for the substance and depends on the <b>temperature and the wavelength</b>.</p>`],
    ['Instruments', `{{fig:polarimeter|The polarimeter: the analyser finds the angle of rotation.}}
<p><b>Polarimetry</b> measures the <b>concentration</b> of an optically active substance. It needs <b>monochromatic</b>, linearly polarised light and a constant temperature. The order is: light source – polariser – sample – analyser – reading. <b>Spectropolarimetry</b> measures how the specific rotation changes with the wavelength and shows the <b>structure (conformation)</b> of molecules such as proteins. In the <b>polarisation microscope</b> polariser and analyser are <b>crossed</b>, so the field is dark; only ordered structures such as muscle, connective tissue and nerve fibres light up.</p>`],
  ],
  keys: ['Natural light: all planes equally probable. Linearly polarised: one plane. Partially: a mixture.', 'Three ways: reflection/refraction, birefringence, dichroism.', 'Brewster: tan θ = n₂/n₁, the reflected beam is fully polarised.', 'o-ray and e-ray: different speeds, orthogonal polarisations, different directions.', 'Dichroic crystals absorb the ordinary ray.', 'α = [α]·c·d; [α] depends on temperature and wavelength.', 'Polarimetry → concentration; spectropolarimetry → structure.'],
  oral: [
    ['What is polarised light and how can it be obtained?', 'In natural light all orientations of the polarisation plane are equally probable. In linearly polarised light all photons are polarised in the same plane, the plane of the electric vector and the direction of propagation. Partially polarised light has a prevailing orientation. Polarised light is obtained by reflection and refraction at a dielectric surface; at Brewster’s angle, tan θ = n2/n1, the reflected beam is completely polarised. It is also obtained by birefringence, where a beam splits into an ordinary and an extraordinary ray, and by dichroism, where the crystal absorbs the ordinary ray.', ['natural / partial / linear', 'polarisation plane (E and v)', 'reflection, Brewster', 'birefringence: o- and e-ray', 'dichroism']],
    ['Explain optical activity and polarimetry.', 'Optically active substances such as sugars and amino acids rotate the polarisation plane of light. The angle is α = [α]·c·d: specific rotation times concentration times path length. Dextrorotatory substances rotate to the right and laevorotatory to the left, seen against the beam. The specific rotation depends on temperature and wavelength. In a polarimeter monochromatic light passes a polariser, the sample and an analyser; the measured angle gives the concentration. Spectropolarimetry measures the rotation at different wavelengths and shows the structure of molecules.', ['rotate the plane; sugars, amino acids', 'α = [α]cd', 'D right, L left', 'polariser – sample – analyser', 'concentration; structure by spectropolarimetry']],
  ],
  mcq: [
    ['In natural light the orientations of the polarisation plane are', 'all equally probable', 'all the same', 'limited to two planes', 'Many atoms emit independently.'],
    ['In linearly polarised light all photons are polarised', 'in the same plane', 'in random planes', 'in two perpendicular planes', 'Linear = one line in the front view.'],
    ['Ordinary and extraordinary ray have', 'different speeds, orthogonal polarisations and different directions', 'the same speed, orthogonal polarisations and different directions', 'different speeds, orthogonal polarisations and the same direction', 'All three things: speed, plane, direction.'],
    ['A dichroic crystal', 'absorbs the ordinary ray', 'absorbs the extraordinary ray', 'splits the light without absorption', 'Only the e-ray leaves the crystal.'],
    ['At Brewster’s angle', 'the reflected beam is completely polarised', 'the refracted beam is completely polarised', 'no light is refracted', 'The refracted beam is only partially polarised.'],
    ['The angle of rotation of the polarisation plane is', 'proportional to concentration and path length', 'inversely proportional to the concentration', 'independent of the path length', 'α = [α]·c·d.'],
    ['The specific rotation depends on', 'temperature and wavelength', 'concentration and path length', 'the intensity of the light', 'Concentration and path length stand separately in the formula.'],
    ['Polarimetry is used to measure', 'the concentration of optically active substances', 'the thickness of tissues', 'the wavelength of light', 'For example sugar in a solution.'],
    ['Spectropolarimetry is used to study', 'the structure of molecules', 'the concentration only', 'the temperature of the skin', 'It follows the rotation over many wavelengths.'],
    ['In the polarisation microscope polariser and analyser are', 'crossed', 'parallel', 'removed', 'So only structures that change the polarisation look bright.'],
  ],
  facts: [
    ['Formula: optical rotation', 'α = [α] · c · d'], ['Formula: Brewster’s angle', 'tan θ<sub>B</sub> = n₂ / n₁'], ['Examples of optically active substances', 'sugars, amino acids, antibiotics'], ['Order of the parts in a polarimeter', 'light source – polariser – sample – analyser – scale'], ['Definition: polarisation plane', 'The plane formed by the electric vector E and the direction of propagation.'], ['Tissues seen in the polarisation microscope', 'muscle, connective tissue, nerve fibres'],
  ],
  why: [
    ['Why do polarised sunglasses reduce the glare of water?', 'Reflected light is <b>partially polarised</b> in one plane; the glasses block exactly this plane.'],
    ['Why must the light in a polarimeter be monochromatic?', 'The specific rotation <b>depends on the wavelength</b>. With white light every colour would be turned by another angle.'],
  ],
},
{
  slug: 'spectra-absorption-scattering', part: 'Light and optics', short: 'Spectra, absorption & scattering', icon: '🌈', title: 'Emission, absorption and scattering of light',
  lead: 'Send light through a blood sample and look at what is missing. The laboratory lives from this idea: absorption tells you which substance it is and how much of it is there.',
  s: [
    ['Energy levels and photons', `{{fig:levels|Jump down: a photon is emitted. Jump up: a photon is absorbed.}}
<p>Electrons in atoms and molecules can have only certain energies, the <b>energy levels</b>. As long as an electron stays on its level, nothing is emitted or absorbed. If it falls to a <b>lower</b> level, a photon is <b>emitted</b>; to jump to a <b>higher</b> level, it must <b>absorb</b> one. The energy of the photon is exactly the difference:</p>
${F('ΔE = h · ν', 'h = Planck’s constant, ν = frequency of the photon – a product')}`],
    ['Three kinds of spectra', `<p>A <b>spectrum</b> is the radiated or absorbed energy <b>versus wavelength</b>.</p>
${T(['Spectrum', 'Source', 'Meaning'], [['Atomic (line)', 'monoatomic gases at low pressure', 'separate lines, typical for each atom'], ['Molecular (band)', 'liquids and some solids', 'many close lines form bands; sensitive to the molecular structure'], ['Continuous (thermal)', 'heated solids and liquids', 'all wavelengths; does not depend on the type of particles, only on temperature']])}
<p><b>Qualitative</b> spectral analysis identifies atoms and molecules <b>by their spectra</b>. <b>Quantitative</b> analysis measures their <b>concentration</b> from the intensity.</p>`],
    ['Absorption: Bouguer, Beer, Lambert', `<p><b>Bouguer’s law:</b> the radiant flux <b>decreases exponentially with the thickness</b> d of the absorbing layer. <b>Beer’s law:</b> the absorption coefficient is <b>directly proportional to the concentration</b> c. Together:</p>
${F('Φ = Φ₀ · e<sup>−αd</sup> &nbsp;&nbsp; α = ε′ · c &nbsp;&nbsp;→&nbsp;&nbsp; Φ = Φ₀ · 10<sup>−εcd</sup>', 'α depends on the substance, its concentration and the wavelength')}
<p>For the laboratory we use two numbers without a unit. The <b>transmission coefficient</b> τ = Φ / Φ₀ is the part that gets through. The <b>optical density</b> (extinction) is its logarithm:</p>
${F('D = lg(Φ₀ / Φ) = ε · c · d', 'directly proportional to the concentration – that is why we measure it')}
<p><b>Colorimetry</b> finds the <b>concentration</b> by measuring the optical density. <b>Spectrophotometry</b> studies the <b>structure of molecules</b> by their absorption spectra.</p>`],
    ['Scattering', `<p>In an optically inhomogeneous medium light is sent off in all directions. This is <b>scattering</b>. The <b>wavelength does not change</b>. If the obstacles are <b>much smaller than the wavelength</b>, we speak of <b>Rayleigh (molecular) scattering</b>, and it is <b>proportional to 1/λ⁴</b>. Short waves are scattered much more than long ones. So the sky is blue, warning lights are red, and <b>infrared goes deeper into tissue than ultraviolet</b>. For larger particles the exponent is smaller than 4.</p>
<p>Scattering also weakens the beam exponentially. When a medium absorbs and scatters, the coefficients add up: Φ = Φ₀ · e<sup>−(α+β)d</sup>, with the attenuation coefficient <b>µ = α + β</b>.</p>`],
    ['Two instruments for cloudy samples', `{{fig:nephelo|Where is the detector? Straight ahead: turbidimetry. At 90°: nephelometry.}}
<p><b>Nephelometry</b> measures the light <b>scattered at 90°</b>. The ratio Φ₉₀/Φ₀ is <b>proportional to the concentration of the scattering particles</b>. <b>Turbidimetry</b> measures the light that goes <b>straight through</b> without being scattered.</p>`],
  ],
  keys: ['ΔE = h·ν. Down = emission, up = absorption.', 'Spectrum = energy versus wavelength. Lines: atoms; bands: molecules; continuous: heated solids and liquids.', 'Qualitative analysis: by spectra. Quantitative: concentration.', 'Bouguer: exponential fall with thickness. Beer: absorption coefficient ~ concentration.', 'D = lg(Φ₀/Φ) = ε·c·d.', 'Colorimetry → concentration; spectrophotometry → molecular structure.', 'Rayleigh: particles ≪ λ, scattering ~ 1/λ⁴, wavelength unchanged. IR penetrates deeper than UV.', 'Nephelometry at 90°, turbidimetry straight ahead.'],
  oral: [
    ['Explain the law of absorption of light in solutions and its use.', 'By Bouguer’s law the radiant flux transmitted through an absorbing medium decreases exponentially with the thickness of the layer, Φ = Φ0·e^(−αd). By Beer’s law the absorption coefficient is proportional to the concentration. Together they give the Beer–Lambert–Bouguer law. The optical density D = lg(Φ0/Φ) = εcd is directly proportional to the concentration. Colorimetry measures D to find the concentration; spectrophotometry records absorption spectra to investigate molecular structure.', ['exponential with thickness', 'α proportional to c', 'D = lg(Φ0/Φ) = εcd', 'colorimetry: concentration', 'spectrophotometry: structure']],
    ['Describe the types of spectra and spectral analysis.', 'A spectrum is the radiated or absorbed energy as a function of wavelength. Photons are emitted or absorbed when electrons change their energy level, with hν = ΔE. Monoatomic gases at low pressure give line spectra that are characteristic of the atom. Liquids and some solids give band spectra, which are sensitive to molecular structure. Heated solids and liquids give a continuous spectrum that depends only on temperature. Qualitative analysis identifies substances by their spectra, quantitative analysis measures their concentration.', ['definition', 'hν = ΔE', 'lines / bands / continuous', 'sources of each', 'qualitative and quantitative']],
    ['What is light scattering? Explain Rayleigh’s law and its consequences.', 'Scattering is the deviation of light in all directions in an optically inhomogeneous medium; the wavelength does not change. Rayleigh scattering is caused by inhomogeneities much smaller than the wavelength. The scattered flux is inversely proportional to the fourth power of the wavelength. So short wavelengths are scattered much more: the sky is blue, danger signals are red and infrared penetrates deeper into tissue than ultraviolet. Nephelometry measures the light scattered at 90 degrees and turbidimetry the unscattered light.', ['inhomogeneous medium, λ unchanged', 'particles much smaller than λ', '1/λ⁴', 'sky, red signals, IR deeper', 'nephelometry / turbidimetry']],
  ],
  mcq: [
    ['The energy difference between two levels equals', 'Planck’s constant times the frequency of the photon', 'Planck’s constant divided by the frequency of the photon', 'Planck’s constant plus the frequency of the photon', 'ΔE = h·ν.'],
    ['A spectrum shows the radiated or absorbed energy versus', 'wavelength', 'amplitude', 'viscosity', 'Each wavelength has its own energy value.'],
    ['Monoatomic gases at low pressure give', 'line spectra', 'band spectra', 'continuous spectra', 'Bands: molecules. Continuous: hot solids and liquids.'],
    ['Qualitative spectral analysis identifies atoms and molecules by their', 'spectra', 'concentration', 'mass', 'The concentration is quantitative analysis.'],
    ['With the thickness of an absorbing layer the transmitted flux', 'decreases exponentially', 'decreases linearly', 'increases exponentially', 'Bouguer’s law.'],
    ['By Beer’s law the absorption coefficient is', 'directly proportional to the concentration', 'inversely proportional to the concentration', 'independent of the concentration', 'Twice the particles, twice the absorption.'],
    ['The optical density is', 'directly proportional to the concentration', 'inversely proportional to the concentration', 'independent of the concentration', 'D = ε·c·d.'],
    ['Colorimetry determines', 'the concentration by measuring the optical density', 'molecular structures by absorption spectra', 'the colour of a surface by eye', 'The second is spectrophotometry.'],
    ['Spectrophotometry investigates', 'molecular structures by their absorption spectra', 'the concentration by scattered light', 'the temperature by thermal spectra', 'It records absorption at many wavelengths.'],
    ['Rayleigh scattering is caused by inhomogeneities', 'much smaller than the wavelength', 'equal to the wavelength', 'much larger than the wavelength', 'For large particles the exponent is smaller than 4.'],
    ['The wavelength is halved. Rayleigh scattering becomes', '16 times stronger', '4 times stronger', '16 times weaker', '2⁴ = 16.'],
    ['Compared with UV, infrared radiation penetrates tissue', 'deeper', 'less deeply', 'equally', 'It is scattered much less.'],
    ['In nephelometry one measures light', 'scattered at 90°', 'transmitted straight ahead', 'reflected at 180°', 'Straight ahead is turbidimetry.'],
    ['The ratio measured in nephelometry is proportional to', 'the concentration of the scattering particles', 'the wavelength of the light', 'the mass of the solvent', 'More particles, more scattered light.'],
    ['Scattering reduces the radiant flux', 'exponentially', 'linearly', 'not at all', 'Like absorption; the coefficients add up: µ = α + β.'],
  ],
  facts: [
    ['Formula: energy of a photon', 'ΔE = h · ν'], ['Formula: Beer–Lambert–Bouguer law', 'Φ = Φ₀ · 10<sup>−εcd</sup>'], ['Formula: optical density', 'D = lg(Φ₀ / Φ) = ε · c · d'], ['Formula: transmission coefficient', 'τ = Φ / Φ₀'], ['Rayleigh’s law', 'scattered flux ~ 1 / λ⁴'], ['Formula: attenuation coefficient', 'µ = α + β (absorption + scattering)'], ['What does the absorption coefficient depend on?', 'type of particles, concentration, wavelength'],
  ],
  why: [
    ['Why is the sky blue?', 'Air molecules scatter short waves much more than long ones (<b>1/λ⁴</b>), so blue light reaches us from all sides.'],
    ['Why does the laboratory use the optical density and not the transmission?', 'D is a <b>straight line</b> with the concentration (D = εcd). The transmission falls exponentially and is harder to read.'],
    ['What does it mean when the optical density D rises by 1?', 'D is a decimal logarithm: D = 1 lets 1/10 of the light through, D = 2 only 1/100.'],
  ],
},
{
  slug: 'infrared-ultraviolet', part: 'Light and optics', short: 'Infrared & ultraviolet', icon: '🔥', title: 'Infrared and ultraviolet radiation',
  lead: 'On one side of the rainbow is heat, on the other side chemistry. Infrared warms the tissue; ultraviolet changes molecules – sometimes to our benefit, sometimes not.',
  s: [
    ['Two invisible neighbours', `{{fig:emspectrum|Infrared lies beyond red, ultraviolet beyond violet.}}
<p><b>Infrared (IR)</b> reaches from <b>760 nm to 1 mm</b>, up to the radio waves. <b>Ultraviolet (UV)</b> reaches from <b>380 nm down to 10 nm</b>, to the X-rays. The eye sees neither of them.</p>
<p>IR is divided into <b>near</b> (760 nm–2.5 µm), <b>mid</b> (2.5–50 µm) and <b>far</b> IR (50 µm–1 mm). <b>All heated bodies emit IR</b>. About half of the energy of the Sun (surface about 6000 °C) is infrared. The human body has its maximum at about <b>9500 nm, in the mid-IR</b>.</p>`],
    ['Infrared: properties and use', `<p>Water absorbs IR strongly above 1.5 µm. Ordinary glass lets only the near IR through. IR is little scattered and enters the tissue about <b>2 cm</b> deep. Its effect is <b>thermal</b>.</p>
<p>IR detectors turn radiation into an electric signal. <b>Non-selective</b> ones (thermopile, bolometer) react to all wavelengths; <b>selective</b> ones (photoresistor, photocell, photomultiplier) only to some.</p>
<ul><li><b>Physiotherapy:</b> IR lamps warm the tissue and speed up blood circulation and metabolism.</li><li><b>Thermography:</b> a camera measures the IR from the skin and draws a map of its temperature. It is <b>completely harmless</b> and can show inflammation or poor circulation, but its spatial resolution is low.</li></ul>`],
    ['Ultraviolet: properties', `<p>The Sun emits all UV, but the atmosphere lets through only <b>UVA and a part of UVB</b>. Artificial sources are <b>mercury lamps</b>; at lower vapour pressure they emit shorter wavelengths. <b>Ordinary glass absorbs UV</b>, so lamps and lenses are made of <b>fused quartz</b>. UV detectors are always selective; photographic paper also works.</p>
<p>UV photons carry much energy. They can <b>ionise</b>, start <b>photochemical reactions</b> (oxidation, reduction, polymerisation) and cause <b>fluorescence</b>. They enter the skin only about <b>0.2 mm</b>. Too much UV inflames the eye and makes the lens cloudy.</p>`],
    ['The three UV zones', `{{fig:uvzones|Zone A, B and C with their main effects.}}
${T(['Zone', 'Wavelength', 'Main effect'], [['UVA – antirachitic', '380–315 nm', 'vitamin D synthesis (prevents rickets and osteomalacia), pigmentation (melanin)'], ['UVB – erythemic', '315–280 nm', 'sunburn (erythema), skin ageing, <b>cancer</b>; more of it when the ozone layer is thin'], ['UVC – germicidal', '280–200 nm', 'kills bacteria and viruses → <b>sterilisation</b>; strongly carcinogenic']])}
<p>Below 200 nm lies the vacuum UV. Learn the zones as in the table for the exam. For the clinic, remember that vitamin D is formed best around 290–315 nm, so at the border to and inside the UVB zone.</p>`],
  ],
  keys: ['IR 760 nm–1 mm, UV 380–10 nm. Both invisible.', 'Human body: maximum at about 9500 nm (mid-IR).', 'IR: thermal effect, about 2 cm deep, glass transmits near IR.', 'UV: ionising and photochemical effect, about 0.2 mm deep, needs quartz.', 'Thermography: harmless, shows skin temperature, low resolution.', 'UVA antirachitic + pigmentation, UVB erythema + cancer, UVC germicidal.', 'Ozone absorbs short-wave UV.'],
  oral: [
    ['Describe infrared radiation, its effect and its medical use.', 'Infrared radiation is electromagnetic radiation with wavelengths from 760 nm to 1 mm, divided into near, mid and far infrared. All heated bodies emit it; the human body has its maximum at about 9500 nm. It is strongly absorbed by water, penetrates about 2 cm into tissue and has a thermal effect. It is used in physiotherapy, where heating speeds up circulation and metabolism, and in thermography, a harmless method that measures the infrared flux of the skin and shows the distribution of temperature.', ['760 nm–1 mm', 'heated bodies, 9500 nm', '2 cm, thermal effect', 'physiotherapy', 'thermography, harmless']],
    ['Describe ultraviolet radiation and the effects of its zones.', 'Ultraviolet radiation has wavelengths from 380 to 10 nm. Its sources are the Sun and mercury lamps with quartz envelopes, because ordinary glass absorbs it. It has ionising, photochemical and fluorescent effects and penetrates only about 0.2 mm into the skin. Zone A, 380 to 315 nm, is antirachitic: vitamin D and melanin are produced. Zone B, 315 to 280 nm, is erythemic: it causes sunburn, ageing of the skin and cancer. Zone C, 280 to 200 nm, is germicidal and used for sterilisation, but it is carcinogenic.', ['380–10 nm', 'Sun, mercury lamp, quartz', 'ionising, photochemical, fluorescence; 0.2 mm', 'A antirachitic', 'B erythemic', 'C germicidal']],
  ],
  mcq: [
    ['Infrared radiation has wavelengths from', '760 nm to 1 mm', '380 nm to 10 nm', '10 nm to 3 pm', 'The other two are UV and X-rays.'],
    ['The main effect of infrared radiation on tissue is', 'thermal', 'ionising', 'germicidal', 'It warms the tissue about 2 cm deep.'],
    ['The human body emits most strongly at about', '9500 nm', '950 nm', '550 nm', 'This is mid-infrared.'],
    ['Thermography', 'measures the infrared radiation of the skin', 'irradiates the patient with X-rays', 'measures UV fluorescence', 'It only receives radiation, so it is harmless.'],
    ['UV lamps have an envelope of quartz because', 'ordinary glass absorbs UV', 'quartz absorbs UV', 'quartz produces the UV', 'Glass lets near infrared through but not UV.'],
    ['How deep does UV enter the skin?', 'about 0.2 mm', 'about 2 cm', 'about 2 mm', 'IR reaches about 2 cm.'],
    ['UVB (315–280 nm) mainly causes', 'erythema (sunburn)', 'only a warm feeling', 'the killing of germs', 'It is also linked to skin cancer.'],
    ['Which zone is used for sterilisation?', 'UVC', 'UVA', 'near infrared', 'Germicidal effect at 280–200 nm.'],
    ['Zone A (380–315 nm) is called', 'antirachitic', 'erythemic', 'germicidal', 'Vitamin D prevents rickets.'],
    ['A thinner ozone layer increases on the ground mainly', 'the UVB flux', 'the infrared flux', 'the visible light', 'Ozone absorbs the short-wave UV.'],
    ['Which detector is non-selective?', 'bolometer', 'photocell', 'photomultiplier', 'It reacts to heat, no matter which wavelength.'],
  ],
  facts: [
    ['Wavelength limits of UVA, UVB, UVC', '380–315 nm · 315–280 nm · 280–200 nm'], ['Near, mid and far infrared', '760 nm–2.5 µm · 2.5–50 µm · 50 µm–1 mm'], ['Penetration depth of IR and UV', 'about 2 cm and 0.2 mm'], ['Three physical effects of UV', 'ionisation, photochemical reactions, fluorescence'], ['Artificial source of UV', 'mercury gas-discharge lamp with a quartz envelope'], ['Damage to the eye by UV', 'acute inflammation; the lens loses transparency'],
  ],
  why: [
    ['Why do you not get sunburnt behind a window?', 'Ordinary glass <b>absorbs UVB</b>; the warming near infrared passes through.'],
    ['Why is thermography harmless?', 'The camera only <b>receives</b> the radiation that the body emits anyway. Nothing is sent into the patient.'],
  ],
},
{
  slug: 'x-rays-ct', part: 'Radiation in medicine', short: 'X-rays & CT', icon: '🩻', title: 'X-rays: production, interaction, radiography and CT',
  lead: 'An X-ray picture is a shadow. Bones absorb, lungs let through. To explain the shadow you need three things: how the rays are made, what they do to atoms and how they get weaker.',
  s: [
    ['The X-ray tube', `{{fig:xraytube|Emission, acceleration, impact: only 1–3 % becomes X-rays.}}
<p><b>X-rays</b> are <b>electromagnetic waves from 10 nm to 3 pm</b>; medicine uses <b>5 to 125 pm</b>. They are made in a vacuum tube. The hot <b>cathode emits electrons</b>, a high voltage of <b>10–200 kV</b> accelerates them, and they hit the <b>anode</b>. Only <b>1–3 %</b> of the energy becomes X-rays; the rest is <b>heat</b>. So the anode is made of a metal with a very high melting point and must be cooled.</p>`],
    ['Two mechanisms, two spectra', `{{fig:xrayspec|Characteristic lines stand on the continuous bremsstrahlung.}}
<p><b>Bremsstrahlung</b> (braking radiation): the electric field of the anode atoms slows the electrons down, and the lost energy leaves as radiation. Every electron loses a different amount, so the spectrum is <b>continuous</b>. But no photon can have more energy than one electron, so it has a sharp limit at the <b>short-wavelength end</b>:</p>
${F('λ<sub>min</sub> = h · c / (e · U)', 'higher voltage U → shorter, harder X-rays; for 100 kV about 12 pm')}
<p><b>Characteristic X-rays:</b> a fast electron knocks out an inner electron of an anode atom. An electron from a <b>higher</b> level fills the gap, and the <b>excess energy leaves as an X-ray quantum</b>. The spectrum consists of lines. Their wavelength depends only on the <b>material of the anode</b>, not on the voltage.</p>
<p>By energy, X-rays are ultrasoft (5–20 keV), soft (20–60), medium (60–120), hard (120–250) or ultrahard (over 250 keV).</p>`],
    ['Four ways to interact with matter', `{{fig:xint|The four interactions of an X-ray quantum.}}
${T(['Interaction', 'What happens to the quantum?', 'When does it prevail?'], [['Coherent scattering', 'keeps its energy, only changes direction', 'low energy, strongly bound electrons'], ['Photoeffect', 'disappears; all energy frees and accelerates one electron', '<b>below 80 keV</b>, high atomic number'], ['Compton effect', 'disappears; frees an electron <b>and</b> a new quantum of <b>lower</b> energy appears', '<b>above 80 keV</b>, weakly bound electrons'], ['Pair production', 'disappears near the nucleus; an electron and a positron appear', 'possible from <b>1.02 MeV</b>, prevails above 10 MeV']])}
<p>All of them together weaken the beam <b>exponentially</b>:</p>
${F('I = I₀ · e<sup>−µd</sup>', 'µ = attenuation coefficient, d = thickness of the layer')}`],
    ['Radiography', `<p>The body stands between the tube and a film, screen or detector. Tissues weaken the rays <b>unequally</b>, and a shadow picture appears. Bone has a high attenuation coefficient, few rays reach the film, and it looks <b>white</b>. Lungs are full of air and look <b>dark</b>. The image is adjusted with the voltage (energy, kV) and the current (intensity, mA). Stomach, bowel and vessels hardly differ from their surroundings; here we give <b>contrast media with a high atomic number</b>, which strengthen the photoeffect.</p>`],
    ['Computed tomography', `<p>In <b>CT</b> the tube and the detector <b>rotate around the patient</b> while the table moves. From thousands of measurements the computer calculates the <b>attenuation coefficient of every point</b> of the section. The result is a picture in grey values from <b>−1000 (air) through 0 (water) to about +1000 (bone)</b>. The brightness of a pixel shows the attenuation at this point. So CT shows a real slice without shadows lying on top of each other.</p>`],
  ],
  keys: ['X-rays: 10 nm–3 pm, medicine 5–125 pm. Cathode emits electrons, 10–200 kV, anode.', '1–3 % X-rays, the rest heat.', 'Bremsstrahlung: continuous, limited at the short-wavelength end, depends on the voltage.', 'Characteristic: lines, vacancy filled from a higher level, depends on the anode material.', 'Photoeffect &lt; 80 keV and high Z; Compton &gt; 80 keV; pair production from 1.02 MeV, prevails above 10 MeV.', 'I = I₀·e<sup>−µd</sup>.', 'White = bone (absorbs), dark = lung. Contrast media have a high atomic number.', 'CT numbers: air −1000, water 0, bone +1000.'],
  oral: [
    ['Describe the X-ray tube and the two mechanisms of X-ray generation.', 'The X-ray tube is a vacuum tube with a heated cathode that emits electrons and an anode. A high voltage of 10 to 200 kV accelerates the electrons to the anode; only 1 to 3 % of their energy becomes X-rays, the rest heat. Bremsstrahlung arises when electrons are decelerated by the electric field of the anode atoms; its spectrum is continuous and limited at the short-wavelength end, λmin = hc/eU. Characteristic X-rays arise when inner electrons are knocked out and the vacancies are filled from higher levels; the spectrum consists of lines that depend on the anode material.', ['cathode, anode, vacuum, 10–200 kV', '1–3 % X-rays, heat', 'bremsstrahlung: braking, continuous', 'λmin = hc/eU', 'characteristic: vacancy, lines, anode material']],
    ['Explain the interactions of X-rays with matter.', 'In coherent scattering the quantum keeps its energy and changes only its direction. In the photoeffect the quantum disappears and its whole energy is used to knock out and accelerate an electron; it prevails below 80 keV and in substances with high atomic number. In the Compton effect the quantum knocks out an electron and a new quantum with lower energy appears; it prevails above 80 keV. Pair production near the nucleus gives an electron and a positron; it needs at least 1.02 MeV. The intensity decreases exponentially, I = I0·e^(−µd).', ['coherent: energy kept', 'photoeffect: absorbed, < 80 keV, high Z', 'Compton: lower-energy quantum, > 80 keV', 'pair production ≥ 1.02 MeV', 'I = I0 e^(−µd)']],
    ['Compare radiography and computed tomography.', 'In radiography the body is placed between the X-ray source and a film or detector. Tissues attenuate the X-rays unequally and a shadow image appears: bone is white, lung is dark. Organs with low natural contrast need contrast media with a high atomic number. In computed tomography source and detector rotate around the patient, and the computer calculates the attenuation coefficient at every point of a section. It is shown as grey values from −1000 for air through 0 for water to +1000 for bone.', ['shadow image, unequal attenuation', 'bone white, lung dark', 'contrast media, high Z', 'CT: rotation, calculation of µ', '−1000 / 0 / +1000']],
  ],
  mcq: [
    ['X-rays are', 'electromagnetic waves from 10 nm to 3 pm', 'mechanical waves from 10 nm to 3 pm', 'electromagnetic waves from 1 mm to 760 nm', 'The last range is infrared.'],
    ['For medical use the wavelength is', '5 to 125 pm', '5 to 125 nm', '5 to 125 mm', 'Picometres!'],
    ['In the X-ray tube electrons are emitted by', 'the cathode', 'the anode', 'the glass wall', 'The anode is their target.'],
    ['The accelerating voltage of an X-ray tube is', '10–200 kV', '10–200 V', '10–200 MV', 'Kilovolts.'],
    ['How much of the electron energy becomes X-rays?', '1 to 3 %', '10 to 15 %', '20 to 50 %', 'The rest heats the anode.'],
    ['The spectrum of bremsstrahlung is', 'continuous and limited at the short-wavelength end', 'continuous and limited at the long-wavelength end', 'a line spectrum', 'One photon cannot carry more than the energy eU of one electron.'],
    ['The vacancies in characteristic radiation are filled by electrons from', 'higher energy levels', 'lower energy levels', 'the same energy level', 'They fall down and give off the difference.'],
    ['The wavelength of characteristic X-rays depends on', 'the material of the anode', 'the material of the cathode', 'the accelerating voltage', 'The voltage decides the limit of the bremsstrahlung.'],
    ['The quantum keeps its energy and only changes its direction in', 'coherent scattering', 'the Compton effect', 'the photoeffect', 'Coherent = same energy.'],
    ['An electron is knocked out and a new quantum with lower energy appears. This is', 'the Compton effect', 'the photoeffect', 'coherent scattering', 'In the photoeffect no new quantum appears.'],
    ['The photoeffect prevails', 'below 80 keV', 'above 80 keV', 'above 10 MeV', 'And in substances with a high atomic number.'],
    ['The Compton effect prevails', 'above 80 keV', 'below 80 keV', 'only below 20 keV', 'High energy, weakly bound electrons.'],
    ['Pair production is possible only if the quantum has at least', '1.02 MeV', '80 keV', '2.01 MeV', 'Twice the rest energy of an electron, 2 × 0.511 MeV.'],
    ['When X-rays pass through a layer, their intensity', 'falls exponentially', 'falls linearly', 'stays constant', 'I = I₀·e^(−µd).'],
    ['Contrast media have', 'a high atomic number', 'a low atomic number', 'a low density', 'So the photoeffect is strong.'],
    ['On the CT scale, the value 0 belongs to', 'water', 'air', 'bone', 'Air −1000, bone about +1000.'],
  ],
  facts: [
    ['Formula: shortest wavelength of bremsstrahlung', 'λ<sub>min</sub> = h·c / (e·U)'], ['Formula: attenuation of X-rays', 'I = I₀ · e<sup>−µd</sup>'], ['Energy classes of X-rays', 'ultrasoft 5–20, soft 20–60, medium 60–120, hard 120–250, ultrahard &gt; 250 keV'], ['CT values of air, water and bone', '−1000, 0, about +1000'], ['Four interactions of X-rays with matter', 'coherent scattering, photoeffect, Compton effect, pair production'], ['Where is the maximum of the bremsstrahlung spectrum?', 'at about 1.5 · λ<sub>min</sub>'], ['What do kV and mA regulate?', 'kV = energy (hardness) of the rays, mA = intensity (number of rays)'],
  ],
  why: [
    ['Why is bone white on an X-ray picture?', 'Calcium has a higher atomic number, the <b>photoeffect</b> absorbs many rays, and few reach the film.'],
    ['Why must the anode be cooled?', '97–99 % of the electron energy becomes <b>heat</b>.'],
    ['Why does bremsstrahlung have a shortest wavelength?', 'A single photon can at most take the <b>whole energy eU</b> of one electron, not more.'],
    ['Why does the voltage not change the characteristic lines?', 'They are differences between the <b>energy levels of the anode atoms</b>, and these belong to the material.'],
  ],
},
{
  slug: 'radioactivity', part: 'Radiation in medicine', short: 'Radioactivity', icon: '☢️', title: 'Radioactivity and nuclear medicine',
  lead: 'An unstable nucleus changes by itself. Nobody can say when one nucleus will decay, but for many nuclei the law is exact. Nuclear medicine uses this clock to watch organs at work.',
  s: [
    ['What is radioactive decay?', `<p><b>Radioactivity</b> is the <b>spontaneous change</b> of at least one parameter of an atomic nucleus: its <b>mass number A, its charge (atomic number Z) or its energy</b>. Particles, electromagnetic radiation or both are given off. Unstable nuclei can be natural or made by humans.</p>
${T(['Decay', 'What happens', 'A', 'Z', 'Emitted', 'Example'], [['alpha', 'a heavy nucleus throws out a helium nucleus', '−4', '−2', 'α particle', 'Ra-226 → Rn-222'], ['beta minus', 'neutron → proton', 'same', '+1', 'electron + <b>antineutrino</b>', 'H-3 → He-3'], ['beta plus', 'proton → neutron', 'same', '−1', 'positron + <b>neutrino</b>', 'Rb-79 → Kr-79'], ['electron capture', 'proton + K-electron → neutron', 'same', '−1', 'neutrino + characteristic X-ray', 'Be-7 → Li-7'], ['isomeric transition', 'an excited (metastable) nucleus calms down', 'same', 'same', '<b>γ ray</b>', 'Tc-99m → Tc-99']])}`],
    ['Activity and the law of decay', `<p>The <b>activity</b> is the average number of nuclei that decay per unit of time, <b>A = λ · N</b>. The unit is the <b>becquerel: 1 Bq = 1 decay per second</b>. The old unit is the curie, 1 Ci = 3.7 · 10¹⁰ Bq. The <b>decay constant λ</b> is the probability that a nucleus decays per unit of time.</p>
{{fig:halflife|After every half-life, half of the rest remains.}}
${F('N = N₀ · e<sup>−λt</sup> &nbsp;&nbsp; T<sub>½</sub> = ln 2 / λ &nbsp;&nbsp; A = A₀ · 2<sup>−t/T½</sup>', 'the number of nuclei and the activity fall by half in every half-life')}
<p>Example: after three half-lives (1/2)³ = 1/8 of the activity is left.</p>`],
    ['Three half-lives in the patient', `<p>In the body a radioactive substance gets less in two ways at the same time: it <b>decays</b> (physical half-life T<sub>½</sub>) and it is <b>excreted</b> (biological half-life T<sub>b</sub>). T<sub>b</sub> depends on the chemical substance and on the health of the organs. Both together give the <b>effective half-life</b>:</p>
${F('1/T<sub>eff</sub> = 1/T<sub>½</sub> + 1/T<sub>b</sub>', 'the effective half-life is always shorter than each of the two')}
<p>Example: T<sub>½</sub> = 6 h and T<sub>b</sub> = 3 h give T<sub>eff</sub> = 2 h.</p>`],
    ['Radionuclides in medicine', `<p>A <b>radiopharmaceutical</b> is a radioactive compound that is given to the patient. A radioactive isotope has the <b>same chemical properties</b> as the stable one, so the body treats it in the same way, and we can follow its path.</p>
<ul><li><b>Radiation therapy</b> uses the biological effect to destroy tissue, for example a tumour.</li><li><b>Localisation diagnostics</b> shows <b>where</b> the substance collects.</li><li><b>Functional diagnostics</b> measures <b>how fast</b> an organ takes it up or excretes it, for example the thyroid with iodine-123.</li></ul>
<p>In <b>planar scintigraphy</b> the substance is given, its γ quanta leave the body, a grid of detectors catches them, photomultipliers amplify the light flashes, and the computer draws a map of the distribution.</p>`],
  ],
  keys: ['Radioactivity = spontaneous change of mass number, charge or energy of a nucleus.', 'α: A −4, Z −2. β⁻: Z +1, antineutrino. β⁺: Z −1, neutrino. EC: Z −1, X-ray. IT: only γ.', 'Activity A = λN in becquerel; 1 Ci = 3.7·10¹⁰ Bq.', 'N = N₀e<sup>−λt</sup>; T<sub>½</sub> = ln 2/λ.', '1/T<sub>eff</sub> = 1/T<sub>½</sub> + 1/T<sub>b</sub>; T<sub>eff</sub> is the shortest.', 'Localisation = where; function = how fast (thyroid, I-123).'],
  oral: [
    ['Define radioactivity and describe the types of decay.', 'Radioactivity is the spontaneous change of at least one parameter of an atomic nucleus: mass, charge or energy. In alpha decay a heavy nucleus emits a helium nucleus; the mass number falls by 4 and the atomic number by 2. In beta-minus decay a neutron becomes a proton with emission of an electron and an antineutrino; Z rises by 1. In beta-plus decay a proton becomes a neutron with a positron and a neutrino; Z falls by 1. In electron capture the nucleus absorbs a K-electron. In isomeric transition an excited nucleus emits a gamma quantum and A and Z do not change.', ['spontaneous change of A, Z or E', 'alpha −4 / −2', 'beta minus, antineutrino, Z+1', 'beta plus, neutrino, Z−1', 'electron capture', 'isomeric transition, gamma']],
    ['State the law of radioactive decay and define activity and half-life.', 'The number of radioactive nuclei decreases exponentially: N = N0·e^(−λt). The decay constant λ is the probability of decay per unit of time. The activity is the number of decays per unit of time, A = λN, in becquerel. The half-life is the time in which the number of nuclei and the activity fall to one half, T½ = ln2/λ. In the body we also have the biological half-life by excretion, and 1/Teff = 1/T½ + 1/Tb.', ['N = N0 e^(−λt)', 'λ = probability', 'A = λN, Bq', 'T½ = ln2/λ', 'effective half-life']],
    ['How are radionuclides used in medicine?', 'Radionuclides are used for therapy and diagnosis. In therapy the biological effect of ionising radiation destroys target tissue. In diagnostics a radiopharmaceutical is given; a radioactive isotope has the same chemical properties as the stable one, so its migration, accumulation and excretion can be followed. Localisation diagnostics shows where it accumulates, functional diagnostics measures the rate of accumulation or excretion, for example in the thyroid with iodine-123. In scintigraphy detectors register the emitted gamma quanta and a computer draws the distribution.', ['therapy', 'same chemistry as stable isotope', 'localisation: where', 'function: rate, thyroid I-123', 'scintigraphy']],
  ],
  mcq: [
    ['In alpha decay the mass number and the atomic number', 'fall by 4 and by 2', 'fall by 2 and by 4', 'stay the same', 'A helium nucleus (2 protons, 2 neutrons) leaves.'],
    ['In beta-minus decay', 'a neutron becomes a proton', 'a proton becomes a neutron', 'the nucleus loses a helium nucleus', 'So Z rises by 1.'],
    ['In beta-plus decay the nucleus emits', 'a positron and a neutrino', 'an electron and an antineutrino', 'an alpha particle', 'Beta minus: electron and antineutrino.'],
    ['In isomeric transition', 'only the energy of the nucleus changes', 'the mass number changes', 'the atomic number changes', 'Example: Tc-99m emits a gamma quantum.'],
    ['In electron capture the nucleus takes an electron from', 'the K shell', 'the outermost shell', 'a neighbouring atom', 'The gap then gives characteristic X-rays.'],
    ['One becquerel is', '1 decay per second', '3.7·10¹⁰ decays per second', '1 joule per kilogram', 'The second is the curie, the third the gray.'],
    ['What part of the activity is left after 3 half-lives?', '1/8', '1/3', '1/6', '(1/2)³.'],
    ['The half-life equals', 'ln 2 divided by the decay constant', 'the decay constant divided by ln 2', 'the decay constant times ln 2', 'Large λ, short half-life.'],
    ['Physical half-life 6 h, biological half-life 3 h. The effective half-life is', '2 h', '9 h', '4.5 h', '1/6 + 1/3 = 1/2.'],
    ['Compared with the physical and the biological half-life, the effective one is', 'shorter than both', 'longer than both', 'the average of both', 'Both ways of loss work at the same time.'],
    ['A radioactive isotope can trace a substance in the body because it has', 'the same chemical properties as the stable isotope', 'a different chemical behaviour', 'no radiation', 'The body cannot tell them apart.'],
    ['Functional diagnostics with I-123 examines', 'how fast the thyroid takes up iodine', 'where a bone is broken', 'the density of the thyroid', 'Function = rate. Localisation = where.'],
  ],
  facts: [
    ['Formula: activity', 'A = λ · N'], ['Formula: law of radioactive decay', 'N = N₀ · e<sup>−λt</sup>'], ['Formula: effective half-life', '1/T<sub>eff</sub> = 1/T<sub>½</sub> + 1/T<sub>b</sub>'], ['How many becquerel is one curie?', '3.7 · 10¹⁰ Bq'], ['Definition: decay constant', 'The probability that a nucleus decays per unit of time (s⁻¹).'], ['What does the biological half-life depend on?', 'On the chemical substance and on the function of the organs that store and excrete it.'], ['Which nuclide is the standard example of isomeric transition?', 'Technetium-99m (Tc-99m)'],
  ],
  why: [
    ['Why is Tc-99m so useful in diagnostics?', 'It emits only <b>γ rays</b>, which leave the body, and no α or β particles that would only burden the patient. Its half-life is short (6 h).'],
    ['Why is the effective half-life always the shortest?', 'Decay and excretion take the substance away <b>at the same time</b>, so it disappears faster than by either way alone.'],
  ],
},
{
  slug: 'dosimetry-protection', part: 'Radiation in medicine', short: 'Dosimetry & protection', icon: '🛡️', title: 'Dosimetry and radiation protection',
  lead: 'Radiation that passes through you does nothing. Only the energy that stays inside can harm. Dosimetry measures this energy; protection keeps it as small as possible.',
  s: [
    ['Absorbed dose', `<p><b>Dosimetry</b> measures and calculates the effect of ionising radiation on matter. The basic quantity is the <b>absorbed dose</b>: the energy given to a unit of mass.</p>
${F('D = ΔE / Δm', 'unit: gray, 1 Gy = 1 J/kg; old unit 1 rad = 0.01 Gy')}
<p>The <b>dose rate</b> is the dose per unit of time (Gy/s). The <b>biological effect increases with the dose rate</b>: the same dose in a short time harms more, because the cells have less time for repair.</p>`],
    ['Equivalent dose', `<p>One gray of alpha radiation harms much more than one gray of X-rays. So we multiply by a <b>quality factor Q</b>:</p>
${F('H = D · Q', 'equivalent dose in sievert (Sv); old unit 1 rem = 0.01 Sv')}
${T(['Radiation', 'Q'], [['X-rays, gamma rays, beta particles', '1'], ['protons (&gt; 2 MeV), slow neutrons (&lt; 10 keV)', '5'], ['fast neutrons (100 keV–2 MeV)', '20'], ['alpha particles', '20']])}`],
    ['Exposure and the f-factor', `<p>It is easy to measure what radiation does to air. The <b>exposure X</b> is the electric charge of the ions of one sign that are produced in a unit mass of <b>air</b>, X = ΔQ/Δm, in <b>C/kg</b> (old unit: roentgen, 1 R = 2.58 · 10⁻⁴ C/kg). It is defined <b>only for X-rays and gamma rays in air</b>. With a factor we get the absorbed dose in tissue: <b>D = f · X</b>. The factor depends on the quantum energy and on the medium. At <b>low energy</b> (photoeffect) bone absorbs much more than soft tissue; at <b>medium energy</b> (Compton) both absorb about the same.</p>`],
    ['Measuring instruments', `<p><b>Dosimeters measure the dose or exposure, radiometers measure the activity</b> of a source. By principle there are:</p>
<ul><li><b>Ionisation detectors:</b> radiation ionises the gas in a chamber, and the current is proportional to the exposure rate. The pen dosimeter is a small one without a battery. Gas is not equivalent to tissue, so corrections are needed.</li><li><b>Scintillation detectors:</b> a crystal such as NaI(Tl) gives a flash of light, and a photomultiplier turns it into an electric pulse. Fast and precise, for real-time measurement.</li><li><b>Thermoluminescent detectors (TLD):</b> a crystal such as LiF stores the energy. When it is heated later, it gives off light in proportion to the dose. Ideal for personal badges.</li><li><b>Semiconductor detectors</b> measure the energy distribution of the radiation; there are also chemical detectors.</li></ul>`],
    ['Where does our dose come from?', `<p>The <b>natural background</b> comes from cosmic radiation (more at height) and from the ground, water and air (uranium, thorium, radium, <b>radon</b>, potassium, carbon). Of the artificial radiation more than 90 % comes from <b>medical diagnostics</b>, mainly radiography.</p>
${T(['Source (µSv per year)', 'Bulgaria', 'World'], [['natural', '2300', '2800'], ['man-made', '1500', '800'], ['total', '3800', '3600']])}`],
    ['Radiation protection', `{{fig:protect|Four practical rules: less activity, less time, more distance, shielding.}}
<p>Three principles: <b>justification</b> (the benefit must be larger than the risk and there is no safer way), <b>optimisation</b> or <b>ALARA</b> (as low as reasonably achievable, even below the legal limit) and <b>limitation</b> (legal dose limits must be kept).</p>
<p>In practice: use a <b>source with low activity</b>, keep the <b>time</b> short (dose ~ time), keep the <b>distance</b> large (dose ~ 1/d²) and use <b>shielding</b> (lead, concrete, water).</p>`],
  ],
  keys: ['Absorbed dose D = ΔE/Δm in gray. Equivalent dose H = D·Q in sievert.', 'Q: photons and beta 1, protons and slow neutrons 5, fast neutrons and alpha 20.', 'Exposure: charge per mass of <b>air</b>, C/kg, only X-rays and gamma rays.', 'The biological effect increases with the dose rate.', 'Dosimeter = dose; radiometer = activity.', 'TLD: LiF, heated → light. Scintillation: NaI(Tl) + photomultiplier.', 'Justification, optimisation (ALARA), limitation.', 'Activity, time, distance (1/d²), shielding.'],
  oral: [
    ['Define absorbed dose, equivalent dose and exposure.', 'The absorbed dose is the energy of ionising radiation absorbed per unit mass, D = ΔE/Δm, in gray. The equivalent dose takes the biological effect of the type of radiation into account: H = D·Q, in sievert. The quality factor is 1 for photons and beta particles and 20 for alpha particles. The exposure is the electric charge of ions of one sign produced per unit mass of air by X-rays or gamma rays, in coulomb per kilogram. From it the absorbed dose is found with D = f·X.', ['D = ΔE/Δm, Gy', 'H = D·Q, Sv', 'Q = 1 / 20', 'exposure only air, X and γ, C/kg', 'D = f·X']],
    ['Which detectors of ionising radiation do you know?', 'Ionisation detectors contain gas; the radiation ionises it and the current is proportional to the exposure rate. Scintillation detectors contain a crystal such as NaI(Tl) that emits light flashes, which a photomultiplier changes into electrical pulses. Thermoluminescent detectors such as lithium fluoride store energy and release it as light when heated; they are used as personal dosimeters. There are also semiconductor and chemical detectors. Dosimeters measure dose, radiometers measure activity.', ['ionisation: gas, current', 'scintillation: NaI(Tl), photomultiplier', 'TLD: LiF, heating', 'semiconductor, chemical', 'dosimeter versus radiometer']],
    ['Explain the principles and practical rules of radiation protection.', 'The three principles are justification, optimisation and limitation. Radiation is used only if the benefit is greater than the risk; the exposure is kept as low as reasonably achievable, ALARA; and the legal limits must not be exceeded. In practice we use sources with low activity, shorten the time of exposure, increase the distance, because the dose falls with the square of the distance, and use shielding of lead, concrete or water.', ['justification', 'optimisation, ALARA', 'limitation', 'activity and time', 'distance 1/d²', 'shielding']],
  ],
  mcq: [
    ['The absorbed dose is', 'absorbed energy per unit mass', 'charge per unit mass of air', 'decays per second', 'The others are exposure and activity.'],
    ['The unit of the absorbed dose is', 'gray', 'sievert', 'becquerel', '1 Gy = 1 J/kg.'],
    ['The unit of the equivalent dose is', 'sievert', 'gray', 'coulomb per kilogram', 'H = D·Q.'],
    ['The quality factor of alpha particles is', '20', '1', '5', 'Photons and beta particles have 1.'],
    ['A tissue absorbs 0.1 Gy of alpha radiation. The equivalent dose is', '2 Sv', '0.1 Sv', '0.005 Sv', '0.1 × 20.'],
    ['Exposure is defined for', 'X-rays and gamma rays in air', 'all radiation in tissue', 'alpha particles in water', 'It measures the ionisation of air.'],
    ['With increasing dose rate the biological effect', 'increases', 'decreases', 'does not change', 'The cells have less time to repair.'],
    ['Radiometers measure', 'the activity', 'the dose', 'the exposure', 'Dosimeters measure dose and exposure.'],
    ['Semiconductor detectors are used to measure', 'the energy distribution of the radiation', 'the velocity of blood', 'the mass of the source', 'They give the energy spectrum.'],
    ['A thermoluminescent detector gives off light when it is', 'heated', 'cooled', 'magnetised', 'The light is proportional to the stored dose.'],
    ['You stand twice as far from a small source. The dose falls to', 'one quarter', 'one half', 'one eighth', 'Dose ~ 1/d².'],
    ['ALARA means that exposure should be', 'as low as reasonably achievable', 'as low as the law allows', 'zero in all cases', 'Even below the legal limits if that is practical.'],
    ['Most of the artificial radiation dose of the population comes from', 'medical diagnostics', 'nuclear power plants', 'fallout', 'More than 90 %.'],
  ],
  facts: [
    ['Formula: equivalent dose', 'H = D · Q'], ['Formula: absorbed dose from exposure', 'D = f · X'], ['How much is 1 rad, 1 rem, 1 R?', '0.01 Gy – 0.01 Sv – 2.58 · 10⁻⁴ C/kg'], ['Quality factors', 'X-ray, γ, β: 1 · protons, slow neutrons: 5 · fast neutrons, α: 20'], ['Three principles of radiation protection', 'justification, optimisation (ALARA), limitation'], ['Four practical rules', 'less activity, less time, more distance, shielding'], ['Material of a TLD and of a scintillation detector', 'LiF – NaI(Tl)'], ['Natural sources of radiation', 'cosmic radiation; radionuclides in soil, water and air (radon, uranium, thorium, potassium)'],
  ],
  why: [
    ['Why is alpha radiation so harmful inside the body?', 'It gives all its energy to a <b>very short track</b>, so it does dense damage there: quality factor 20.'],
    ['Why does radiation that passes straight through do no harm?', 'Only <b>absorbed energy</b> can ionise molecules and change cells.'],
    ['Why does the person who takes the X-ray leave the room?', '<b>Distance</b> (1/d²), <b>shielding</b> by the wall and shorter exposure – and he does this many times every day.'],
  ],
},
];
