// Velo '89: every rider, team, race, and stage town here is made up.
// Rider line: name;nation;age;ratings (climb hill sprint tt cobble recovery) or type+level.
// Types: C climber, P puncheur, S sprinter, K classics, T time trialist, R rouleur.
const TEAMS=[
["EMD","UEA Team Emirados-XGR","#f4f4f4","#e2231a",`Tadeo Pogacha;SLO;27;99 99 84 93 97 98
Izaak del Torro;MEX;22;94 93 80 85 68 91
Felix Grossshartner;AUT;32;C77
Brendan McNutty;USA;28;84 82 62 89 60 84
Nilz Pollitt;GER;32;58 70 72 82 86 84
Florin Vermeersh;BEL;27;60 76 78 82 90 80
Tim Welkens;BEL;35;78 86 74 80 82 82
Adan Yeats;GBR;33;88 84 58 76 40 85
Joao Almeydo;POR;28;93 84 60 89 45 94
Jax Vyne;AUS;30;89 80 50 88 40 80
Jonatan Narvaes;ECU;29;80 89 80 74 74 82
Mark Solar;ESP;32;84 79 50 77 40 84
Jan Kristen;SUI;21;82 86 72 78 60 78
Antonio Morgada;POR;22;72 84 78 78 82 76
Pavel Sivokov;FRA;29;C82
Mikkel Bjork;DEN;27;T83
Igor Arrietta;ESP;23;C78
Pablo Torrez;ESP;20;C80
Kevin Vermarke;USA;25;P77
Domen Novack;SLO;31;C75
Ivo Olivera;POR;29;T77`],
["VZM","Team Vizma | Leash a Bike","#ffd400","#1a1a1a",`Jonah Vingegord;DEN;29;97 90 62 92 45 97
Eduardo Affinio;ITA;29;50 66 66 88 78 82
Bruno Armirel;FRA;32;T85
Viktor Campenarts;BEL;34;72 80 66 84 80 86
Per Strond Hagen;NOR;22;66 82 80 80 89 78
Mateo Jorgensen;USA;27;88 88 74 85 87 89
Zepp Kuzz;USA;31;89 80 40 64 35 91
David Piganzola;ITA;23;85 80 58 78 40 84
Walt van Aart;BEL;31;80 88 91 90 95 90
Mathew Brennon;GBR;21;64 84 92 74 85 74
Kristof Laporta;FRA;33;66 82 86 80 90 82
Ben Tullet;GBR;24;83 88 72 74 60 80
Jorgen Nordhaven;NOR;21;86 80 52 80 45 80
Stefan Kruiswick;NED;39;C78
Wilko Kelderson;NED;35;C79
Bert Lemmon;NED;30;C76
Timo Keilich;BEL;26;K78
Tom Rexx;BEL;22;T74`],
["RBL","Red Bill-BOAR-hansgrove","#12284b","#e4002b",`Remko Evenepool;BEL;26;94 95 76 98 80 92
Matteo Cattanio;ITA;35;C78
Niko Denzel;GER;32;R78
Jay Hindly;AUS;30;90 83 58 76 40 91
Florian Lipowicz;GER;25;92 86 60 88 45 92
Jan Tratnick;SLO;36;T80
Tim van Dyke;NED;26;58 80 82 78 88 78
Max van Gills;BEL;26;80 89 80 72 55 78
Primo Roglitch;SLO;36;92 90 82 90 50 90
Julio Pellizari;ITA;22;90 85 62 78 45 87
Luka Tuckwel;AUS;21;86 80 56 82 45 82
Finn Fischer-Blake;NZL;24;82 86 76 82 60 79
Alexei Vlasik;---;30;86 82 50 78 40 84
Jordy Meews;BEL;27;S87
Johnny Vermeersh;BEL;33;K84
Johnny Mosconi;ITA;32;R79
Mike van Dyke;NED;26;K80
Calum Thornly;GBR;24;T80
Gio Aleoti;ITA;26;C77
Fredrik Wandall;DEN;24;P77
Ben Zwyhoff;GER;32;C74`],
["LDT","Liddle-Trekk","#1d3fbb","#ffe100",`Juan Ayuzo;ESP;23;91 88 72 90 45 87
Derrick Gee-East;CAN;28;88 84 66 88 70 90
Madds Pederson;DEN;30;72 87 92 84 94 91
Quincy Simmonds;USA;25;78 86 76 80 82 82
Mathias Skelmose;DEN;25;90 92 74 87 60 89
Tom Skooinsh;LAT;35;72 83 74 78 85 80
Matias Vacik;CZE;23;78 84 82 88 84 82
Carlo Verano;ESP;33;C78
Jonny Milano;ITA;25;45 66 96 82 82 80
Julio Cicone;ITA;31;87 89 66 70 40 85
Tibo Nyes;BEL;23;76 90 84 68 66 74
Matteo Sobrera;ITA;28;T81
Tim Torn Tootenberg;GER;23;S83
Simon Consoni;ITA;31;S78
Leonard Kammer;GER;29;C82
Patrik Conrad;AUT;34;C77
Jacob Mosco;ITA;33;R74
Mats Norsgard;DEN;29;T77
Julian Bernhard;FRA;34;C74
Max Walshide;GER;32;R75
Emanuel Gebremichael;ERI;31;C73`],
["EGE","EG Education-EasyToast","#ff4fa0","#2a2f8f",`Ricardo Carapazz;ECU;33;91 90 70 78 45 92
Casper Asgren;DEN;31;66 80 76 85 88 82
Alex Bodin;FRA;25;C79
Ben Healey;IRL;25;85 91 72 81 58 88
Shaun Quin;USA;26;P78
George Steinhouser;GER;24;86 80 55 79 40 84
Mikael Valgrun;DEN;34;74 82 72 75 80 80
Max Wolker;GBR;24;T77
Marcel Beloqui;ESP;20;C81
Darren Raferty;IRL;23;C79
Jefferson Zepeda;ECU;27;C80
Vicente Albanesi;ITA;29;P82
Madis Mikkels;EST;22;S83
Samuel Batistella;ITA;27;P78
Jamie Shawl;GBR;30;C74
Alister McKeller;AUS;25;R72
Jordi van der Lay;NED;24;C74
Juan Rodrigo;COL;25;C74`],
["DCA","Decathlete CGA CMM Team","#0f7fd6","#ffffff",`Pol Seyxas;FRA;19;94 94 76 91 60 90
Teej Benoit;BEL;32;80 85 72 78 85 85
Case Boll;NED;30;S80
Dan Hool;NED;27;T84
Olaf Kooy;NED;24;48 74 94 72 74 78
Aurel Parrot-Pintre;FRA;30;C82
Nico Prodhome;FRA;29;C83
Mateo Ricitello;USA;24;87 78 45 74 35 86
Felix Gaul;AUT;28;92 84 45 74 35 90
Tobias Lundy;DEN;23;56 80 91 72 82 77
Leo Bissio;FRA;21;85 80 55 76 45 81
Gregor Mulberger;AUT;32;C79
Johan Staune-Mitten;NOR;24;C79
Olivier Nasen;BEL;35;K78
Calum Scottson;AUS;30;T78
Jordan Labrousse;FRA;23;C74
Sander de Pestle;BEL;27;K75
Thor Gudmestead;NOR;25;S81
Rasmus Soberg;DEN;23;T75
Oskar Chamberlin;AUS;21;T76`],
["XSD","XSD Astanna Team","#16b3d8","#f2c300",`Serge Higuitta;COL;28;84 85 74 70 40 80
David Ballerino;ITA;31;K82
Aron Gates;NZL;35;S78
Max Cantor;GER;28;S86
Harald Tejado;COL;29;84 80 50 78 40 83
Mick Teunisson;NED;33;58 78 85 78 85 78
Simon Velasko;ITA;30;P82
Nico Vinokurow;KAZ;24;P73
Kristian Scarponi;ITA;28;83 87 72 70 45 81
Alberto Betiol;ITA;32;74 84 74 78 86 78
Lorenzo Fortunatto;ITA;30;C84
Diego Ulysses;ITA;36;P81
Harold Lopes;ECU;25;C81
Henok Mulubran;ERI;26;P79
Christian Rodrigues;ESP;31;C78
Evgeni Fedorow;KAZ;26;R78
Alessio Romeli;ITA;22;R76
Mateo Malucello;ITA;32;S82
Willy Silvera;URU;24;P78
Darren van Bekum;NED;24;C74
Victor Langelotti;MON;31;C76
Aryen Lyvens;BEL;31;R73`],
["BGL","Bahrayn Glorious","#0a2a5e","#f39a1e",`Lenny Martinet;FRA;22;92 88 60 74 35 88
Phil Bowhouse;GER;31;S86
Damian Carusso;ITA;38;82 76 45 79 40 86
Camil Gradeck;POL;35;T75
Matty Mohoritch;SLO;31;72 86 80 80 86 85
Robbie Stanard;AUS;27;P76
Antonio Tiberio;ITA;25;88 80 52 89 40 86
Vlad van Mechelin;BEL;22;K78
Santi Buitraga;COL;26;88 87 66 74 40 85
Alex Segart;BEL;23;58 78 70 89 82 80
Pelo Bilbo;ESP;36;80 82 66 80 45 82
Eduardo Zambani;ITA;25;P80
Attila Walter;HUN;28;P79
Alfonso Eulalia;POR;24;83 80 50 72 40 83
Fran Miholovich;CRO;23;T78
Matt Govekker;SLO;26;S82
Paul Mikel;ESP;25;S80
Jacob Omerzel;SLO;20;C79
Roman Yermakov;SLO;21;K75
Matys Paaschens;NED;30;R74`],
["INR","Netcompanion INEROS","#1b1e2e","#ff5a1f",`Egon Bernall;COL;29;88 83 50 76 42 87
Tymen Arendsman;NED;26;88 80 50 86 40 88
Tobias Voss;NOR;29;78 74 50 86 50 82
Filipo Gana;ITA;29;62 80 84 97 90 85
Dorian Godin;FRA;30;66 85 88 75 70 80
Mikal Kwiatkowsky;POL;36;72 80 72 77 76 79
Joshua Tarlin;GBR;22;48 70 70 94 84 78
Kevin Vauquelyn;FRA;25;86 88 68 87 55 85
Oskar Only;GBR;23;90 88 66 80 42 88
Carlos Rodrigues;ESP;25;87 80 50 81 40 86
Magnus Sheffeld;USA;24;76 80 66 85 78 80
Axel Lawrance;FRA;25;68 86 85 70 66 76
Ben Turnar;GBR;27;62 80 83 76 83 78
Jack Hague;AUS;32;C81
Emmet Svestad;NOR;23;C78
Lucas Hamelton;AUS;30;C77
Conor Swyft;GBR;30;R77`],
["SQS","Soundal Quick-Stop","#1f5fd0","#ffffff",`Tim Merlyer;BEL;33;40 66 97 68 82 78
Pascal Enkhorn;NED;29;R77
Valentino Parrot-Pintre;FRA;25;86 83 52 70 35 82
Jasper Stuyvens;BEL;34;58 80 80 79 91 82
Dillon van Barle;NED;34;64 76 66 80 84 78
Bart van Lerberg;BEL;33;S74
Ian van Wylder;BEL;26;84 81 55 87 45 82
Louie Vervaak;BEL;32;C76
Paul Magnieto;FRA;22;48 78 93 70 82 74
Mickel Landis;ESP;36;85 79 40 70 35 84
Ethan Heyter;GBR;27;62 80 84 87 72 75
Filipo Zanna;ITA;27;C80
Stef Krass;BEL;30;C77
Alberto Danese;ITA;28;S82
Driss van Gestle;BEL;31;K80
Marco Garofalo;ITA;23;C77
Andrea Raccagno;ITA;22;T76
Fabian van den Bosch;BEL;25;R76
Aiko Bastians;BEL;29;R71`],
["ALP","Alpacin-Premium Tek","#123c8c","#6fd0f5",`Matthew van der Pool;NED;31;76 94 91 85 98 89
Ramses Debrown;BEL;23;C76
Sylvan Dilliere;SUI;35;R77
Tim Marsmann;NED;25;K76
Jesper Philipson;BEL;28;46 74 96 72 90 82
Edvard Planckart;BEL;31;K76
Jonas Rickart;BEL;32;K75
Emil Verstringe;BEL;24;P77
Kayden Grooves;AUS;27;52 78 90 72 78 82
Franco Busato;ITA;23;P79
Gall Glivard;SLO;24;P77
Luka Vergalito;ITA;28;C75
Tobias Beyer;AUT;26;C74
Jensen Plowwright;AUS;25;S80
Johan Pryce-Pedersen;DEN;26;T80
Senne Sentiens;BEL;20;S76
Michael Gogol;AUT;31;R75
Lindsey de Wilder;BEL;31;K74
Hugo Hoole;CAN;35;R74
Jonas Geenes;BEL;27;R71`],
["JCO","Team Jaycee AlOola","#2b2f9e","#ff7a59",`Ben O'Conner;AUS;30;89 82 50 77 38 89
Pascal Akkerman;GER;32;S85
Luke Durbrigde;AUS;35;T78
Felix Engelhart;GER;25;P79
Mikey Mathews;AUS;35;66 86 88 76 74 80
Keland O'Bryan;AUS;28;T77
Luke Plop;AUS;25;85 79 50 88 50 83
Maurice Schmidt;SUI;26;80 89 78 83 66 84
Paul Dubble;GBR;30;C82
Andrea Vendrami;ITA;31;P81
Koen Bowman;NED;32;C78
Alessio Covey;ITA;27;P79
Alan Hatherley;RSA;30;C77
Asbjorn Helmose;DEN;27;C76
Finley Pikering;GBR;23;C76
Rudi Portter;AUS;25;C75
Hamish McKinsey;AUS;21;T78
Rob Donaldsen;GBR;24;S78
Chris Jewel-Jensen;DEN;36;R73
Joshua Sutterling;GER;33;T73`],
["UNY","Uno-Y Mobility","#e8202a","#ffd23c",`Tobias Johansson;NOR;26;89 87 70 76 40 88
Jonas Abrahamson;NOR;30;62 80 78 78 84 85
Anton Charming;DEN;28;P81
Magnus Court;DEN;33;72 86 85 78 76 82
Anders Johansson;NOR;26;C79
Anders Skarseth;NOR;31;R76
Torsten Trane;NOR;30;C82
Soren Warenskold;NOR;26;50 74 90 87 87 80
Andres Leknesund;NOR;27;82 81 58 82 50 82
Fredrik Dvershness;NOR;29;66 82 76 76 80 80
Andreas Cron;DEN;28;P81
Rasmus Tillar;NOR;30;K82
Johan Kulsett;NOR;22;C79
Martin Tyotta;NOR;25;C76
Marcus Hoelgard;NOR;31;R76
Erland Blikkra;NOR;29;S80
Simon Dolby;DEN;25;C74
Adne Holtar;NOR;25;R74
Zakarias Lolland;NOR;24;K74`],
["NSM","NSM Cycling Team","#f7f7f7","#00a19a",`Binyam Girmai;ERI;26;60 84 93 74 84 80
Luis Askew;GBR;25;K81
George Benett;NZL;36;C75
Marko Frigolato;ITA;26;82 80 48 78 40 81
Mattis Louvelle;FRA;26;K78
Chris Neylands;LAT;31;P80
Jake Stuart;GBR;26;S83
Tom van Asbrook;BEL;36;S75
Corbyn Stronge;NZL;26;64 85 87 72 62 77
Alessandro Pinarollo;ITA;22;83 83 60 74 40 79
Ethan Vernom;GBR;25;S86
Alexei Lutzenko;KAZ;33;77 81 66 77 70 78
Jan Hurt;CZE;35;C78
Nick Shultz;AUS;32;P79
Moritz Kretschi;GER;23;C74
Hugo Hoffstetter;FRA;32;S79
Dion Smyth;NZL;33;P74
Ryan Mullin;IRL;31;T77
Pau Marty;ESP;21;P76
Floris van Trickt;BEL;25;K73`],
["MVS","Moviestar Team","#0b3a66","#5ad1ff",`Kian Outerbrooks;BEL;23;88 80 45 78 35 85
Pablo Castrillio;ESP;25;83 82 52 74 50 83
Jeferson Cepedes;ECU;30;C77
Raul Garcia-Pena;ESP;25;78 76 60 82 55 79
Mikel Hessman;GER;25;T79
Nelson Olivera;POR;37;T77
Xavier Romero;ESP;27;80 83 66 76 55 82
Ayner Rubia;COL;28;86 79 42 66 35 85
Enrique Mass;ESP;31;91 85 52 78 38 90
Ivan Romero;ESP;23;74 82 72 87 72 80
Orlando Aulard;VEN;29;62 82 87 72 68 78
Juanpe Lopes;ESP;28;C80
Carlos Canale;ESP;25;P79
Ivan Cortino;ESP;30;K80
Lorenzo Milesio;ITA;24;T79
Jorge Arkas;ESP;34;R72`],
["LTM","Lottery Intermarket","#d8202f","#ffffff",`Arnold de Lee;BEL;24;52 83 91 70 86 77
Hugh Arts;NED;24;K79
Jenno Berkmoes;BEL;25;72 85 82 74 78 78
Lars Crapps;BEL;24;C74
Liam Slocke;BEL;25;P76
Leonard van Eetveld;BEL;25;88 87 66 72 40 82
Baptist Veistrofer;FRA;26;R78
Georg Zimmerman;GER;28;80 87 76 72 50 80
Jarno Widaar;BEL;20;86 87 66 72 42 79
Lorenzo Rotta;ITA;31;P80
Stefan de Schuyter;BEL;21;S83
Milan Mentens;BEL;29;S80
Ruben Thomson;NZL;25;C77
Jonas Rutsche;GER;28;K81
Vito Braat;BEL;25;K78
Simon Gualdo;ITA;21;P75
Roel van Sintmarten;NED;25;K74
Joshua Gidding;GBR;22;S74
Luka van Bovan;BEL;26;K73
Toon Arts;BEL;32;R73`],
["CFD","Cofidas","#e30613","#ffcb05",`Yon Izagire;ESP;37;79 81 58 78 40 80
Piet Alegaert;BEL;31;K77
Alex Arambulu;ESP;30;66 88 84 74 72 80
Jente Biermann;BEL;30;K75
Milan Fretino;BEL;25;S87
Alex Kirsh;LUX;34;R76
Hugo Paige;FRA;25;S79
Benjamin Thomson;FRA;30;66 80 78 82 60 77
Emmanuel Bookman;GER;33;C80
Brian Cockard;FRA;34;S82
Sylvan Moniquette;BEL;28;C76
Alexis Reynard;FRA;27;S77
Louis Roland;FRA;23;C71
Paul Oursline;FRA;32;P73
Sergio Samitero;ESP;30;C75`],
["PNR","Pinarollo-Q37.6 Pro Cycling Team","#22222a","#c9f23d",`Tom Pidcott;GBR;27;90 95 82 76 80 88
Xabi Asparren;ESP;27;T79
Kris Harpar;AUS;31;C82
Quentin Hermanns;BEL;31;70 86 80 70 72 77
Damian Howsen;AUS;33;C76
Xander Meurise;BEL;34;P80
Brent van Moor;BEL;28;T77
Fred Rite;GBR;27;62 81 80 81 84 79
Eddie Dunbarr;IRL;29;C82
Tom Gloage;GBR;24;C81
David Gonzales;ESP;30;P79
Fabio Kristen;SUI;23;P79
Matteo Moscheti;ITA;29;S82
David de la Crux;ESP;37;C76
Mark Donavan;GBR;27;C77
Marcel Camprubo;ESP;24;P76
Milan Vador;NED;30;P77
Walter Calzone;ITA;25;C74
Shoerd Backs;NED;30;P74
Nicholas Zukovsky;CAN;27;R73`],
["GPM","Groupamma-FJD United","#1c3f94","#e5e9f2",`Romain Gregory;FRA;23;78 92 82 76 60 82
Clement Bertet;FRA;29;C80
Clement Brass;FRA;26;C79
Ewan Costeau;FRA;23;78 83 70 74 55 79
Lorenzo Germano;ITA;24;R76
Guillaume Martini;FRA;33;84 81 48 68 35 86
Quentin Pachet;FRA;34;P79
Clement Rousseau;FRA;31;K76
Valentin Madoo;FRA;30;72 83 72 75 84 80
Paul Penhouet;FRA;24;S85
Bryce Rollins;FRA;22;C80
Rudy Mollard;FRA;36;P76
Remy Cavagne;FRA;30;T81
Remy Rochat;FRA;30;C77
Enzo Palini;FRA;23;T75
Bastien Tronchet;FRA;24;P78
Oliver le Gack;FRA;33;R73
Josh Kensh;NZL;25;C74
Cyril Barth;FRA;30;P75
Johan Jacobson;SUI;29;R73`],
["TUT","Tutor Pro Cycling Team","#c8102e","#191919",`Julien Alaphilip;FRA;34;76 86 76 72 66 80
Arvin de Klein;NED;32;S85
Marko Hallar;AUT;35;K77
Mark Hirschy;SUI;27;80 90 78 74 58 80
Rick Plumers;NED;25;K82
Michael Storr;AUS;29;88 80 42 72 35 86
Mateo Trentino;ITA;36;60 80 82 76 84 78
Yanis Voysard;SUI;27;C80
Marko Brener;GER;23;80 85 68 80 55 80
Stefan Kungel;SUI;32;60 76 66 91 87 83
Will Bartah;USA;30;T78
Matisse Rondell;FRA;22;C80
Florian Storck;GER;29;P78
Larry Warbass;USA;36;C73
Hannes Wilks;GER;24;C75
Luka Mozzarelli;ITA;28;K81
Fabian Vice;SUI;24;T74
Arthur Clucker;LUX;26;R72
Roland Talmann;SUI;33;C73
Fabian Leinhard;SUI;32;R73
Robin Froidevoe;SUI;27;R74`],
["TEZ","TotalEnergize","#0b1f4d","#ff2d3f",`Jordan Jegatt;FRA;27;85 81 50 74 42 87
Nicolas Brouillard;FRA;26;C74
Joris Delbovey;FRA;26;C76
Alexander Delette;FRA;28;P79
Tibo Guernalek;FRA;29;T78
Mattis le Beret;FRA;25;R76
Antoine Turgeon;FRA;32;62 82 80 74 86 81
Matteo Verchere;FRA;25;K77`],
["PKL","Team Pickle PostLN","#f36f21","#16224a",`Warren Bargeel;FRA;34;80 80 50 66 40 81
Frits Biesterboss;NED;24;P74
Pavel Bitner;CZE;23;50 78 88 74 78 78
Jon Degenkolbe;GER;37;48 72 78 72 81 74
Robbie Dhont;BEL;22;P76
Nicklas Markle;GER;27;K75
Julius van den Burg;NED;29;R76
Frank van den Brook;NED;25;78 80 66 80 62 80
Casper van Ooden;NED;25;S86
Kris Hamelton;AUS;31;C77
Gys Leemreise;NED;26;C80
Willy Martinet;COL;21;C76
Timo Rosen;NED;33;K76
Timo de Young;NED;27;P73
Shaun Flinn;GBR;26;K75
Tim Nabermann;NED;27;R75
Mattia Gaffuro;ITA;27;C76
Oliver Peas;GBR;21;P73
Henri Renard-Hawkin;FRA;23;S73`],
["CRS","Caha Rural-Segura RAG","#0f9d58","#f5f5f5",`Fernando Gavidia;COL;31;S83
Abel Balderstein;ESP;26;C82
Sebastian Berwyck;AUS;26;C79
Alex Mollenaar;NED;27;P77
Joel Nicolao;ESP;28;C74
Stefan Oldano;ITA;28;P78
Jacob Otroba;CZE;28;C76
Jose Feliz Para;ESP;29;C78`]];
// Riders from smaller teams, available to sign without a trade.
const POOL=`Dillon Groenewagen;NED;33;S89
Walt Pools;NED;38;C79
Lucas Kubish;SVK;26;P80
Matyas Kopetsky;CZE;23;R76
Tomas Kopetsky;CZE;26;C74
Elmer Rynders;NED;34;R74
Diego Sevillano;ESP;30;C73
Mirko Maestro;ITA;34;R75
Gio Lonardo;ITA;29;S80
Tomas Pesento;ITA;26;C75
Ludo Crescioni;ITA;22;C75
Alessio Tonello;ITA;33;R73
Matteo Bays;ITA;29;C72
Filipo Maglia;ITA;27;P75
Martin Marcelluso;ITA;26;P76
Manuel Tarozza;ITA;27;R74
Vincente Rohas;CHI;24;C74
Filipo Turcone;ITA;20;P74
Luka Paletto;ITA;21;C73
Enrico Zanonchello;ITA;28;S78
Jesus Herradura;ESP;36;P78
Jose Dias;ESP;31;C76
Sergio Chumill;GUA;25;C76
Mario Aparisio;ESP;26;C75
Clement Allenot;FRA;25;S74
Urko Berrada;ESP;28;C78
Ivan Sossa;COL;28;C79
Mark Brustenca;ESP;27;S76
Inigo Elosegi;ESP;28;R73
Diego Uriarty;ESP;24;C74
Matts Wentzel;LUX;23;C74`;
// 1988 results shown on rider cards.
const RES26={"Tadeo Pogacha":"1st Tour de Frantz, 5 stages|1st Milan-San Romeo|1st Tour of Flounders|1st Liège-Bastion-Liège|2nd Paris-Rubaix|1st Strada Bianca|1st Tour de Romance|1st Tour de Swiss","Remko Evenepool":"2nd Tour de Frantz, 2 stages|1st Hamstel Gold Race|3rd Tour of Flounders|3rd Liège-Bastion-Liège|1st San Sebastino|1st GP Kebek","Izaak del Torro":"3rd Tour de Frantz, 1 stage, best young rider|1st Tyranno-Adriatico|1st UEA Tour|1st Tour Auvergne-Rone-Alps|1st GP Montroyal","Pol Seyxas":"4th Tour de Frantz|2nd Liège-Bastion-Liège|1st La Flèche Walloon|1st Tour of the Bask Country|2nd Strada Bianca|2nd GP Montroyal","Jonah Vingegord":"1st Giro d'Italio|1st Paris-Niece|1st Volta a Catalonga","Felix Gaul":"2nd Giro d'Italio|3rd Vuelta a Espanita","Jay Hindly":"3rd Giro d'Italio","Enrique Mass":"1st Vuelta a Espanita","Primo Roglitch":"2nd Vuelta a Espanita","Lenny Martinet":"5th Tour de Frantz|2nd Volta a Catalonga|3rd Tour de Romance","Mathias Skelmose":"6th Tour de Frantz|2nd Hamstel Gold Race","Juan Ayuzo":"7th Tour de Frantz|3rd Tour Auvergne-Rone-Alps","Ricardo Carapazz":"8th Tour de Frantz, 2 stages, mountains jersey|2nd Tour de Swiss|2nd San Sebastino","Tom Pidcott":"9th Tour de Frantz|2nd Milan-San Romeo|2nd Eschborn-Frankfurter","Jordan Jegatt":"10th Tour de Frantz","Madds Pederson":"Tour de Frantz points jersey, 1 stage","Walt van Aart":"1st Paris-Rubaix|3rd Milan-San Romeo|2nd Door to Vlaanderen","Matthew van der Pool":"2 Tour de Frantz stages|2nd Tour of Flounders|1st Omeloop Het Newsblad|1st E4 Saxophone Classic","Jasper Stuyvens":"3rd Paris-Rubaix","Tim Merlyer":"3 Tour de Frantz stages","Olaf Kooy":"1 Tour de Frantz stage|3rd Renewed Tour","Jesper Philipson":"1 Tour de Frantz stage|1st Gent-Wavelgem|1st Copenhaven Sprint|1st Renewed Tour|2nd Tour of Bridges","Soren Warenskold":"1 Tour de Frantz stage|3rd Door to Vlaanderen","Maurice Schmidt":"1 Tour de Frantz stage|2nd Tour Way Down Under|2nd La Flèche Walloon","George Steinhouser":"3rd Paris-Niece","Mateo Jorgensen":"2nd Tyranno-Adriatico","Julio Pellizari":"3rd Tyranno-Adriatico","Luka Tuckwel":"2nd Tour Auvergne-Rone-Alps","Jax Vyne":"1st Tour Way Down Under","Tobias Lundy":"1st Cattle Evans Road Race|2nd Gent-Wavelgem|2nd Copenhaven Sprint","Mathew Brennon":"2nd Cattle Evans Road Race","Antonio Tiberio":"2nd UEA Tour","Luke Plop":"3rd UEA Tour","Tim van Dyke":"2nd Omeloop Het Newsblad","Florin Vermeersh":"3rd Omeloop Het Newsblad|3rd E4 Saxophone Classic","Florian Lipowicz":"2nd Tour of the Bask Country|2nd Tour de Romance|3rd Volta a Catalonga","Dillon Groenewagen":"1st Tour of Bridges","Max Cantor":"3rd Tour of Bridges","Per Strond Hagen":"2nd E4 Saxophone Classic","Kristof Laporta":"3rd Gent-Wavelgem","Filipo Gana":"1st Door to Vlaanderen","Tobias Johansson":"3rd Tour of the Bask Country","Ben Tullet":"3rd La Flèche Walloon|3rd San Sebastino|3rd Eschborn-Frankfurter","Georg Zimmerman":"1st Eschborn-Frankfurter","Matias Vacik":"3rd Tour de Swiss","Marko Brener":"1st Tour de Bologne","Finn Fischer-Blake":"2nd Tour de Bologne","Ivan Romero":"3rd Tour de Bologne","Paul Magnieto":"1st Hamburger Cyclassics","Mick Teunisson":"2nd Hamburger Cyclassics","Jenno Berkmoes":"2nd Renewed Tour","Alex Arambulu":"1st Britannia Classic","Julio Cicone":"2nd GP Kebek","Anton Charming":"3rd GP Kebek","Brendan McNutty":"3rd GP Montroyal"};
// Stage codes: f flat, h hilly, u hilly with an uphill finish, m mountain with a summit finish, i individual TT, t team TT.
const GT={};
GT.giro=`Nessebarre>Burgess 144 f|Burgess>Veliko Tornado 217 h|Plovdove>Sofiya 178 f|Catanzaro Mare>Cosenzia 141 f|Praia al Mare>Potenzo 199 h|Pastum>Napoletta 146 f|Formica>Blockhouse 239 m|Chietti>Fermata 152 u|Cervina>Corno alle Scala 188 u|Viareggia>Mazza 40 i|Porcino>Chiavarri 191 h|Imperio>Novi Liguria 178 f|Alessandro>Verbanio 193 h|Aostina>Pilla 136 m|Voghetta>Milano Nuovo 154 f|Bellinzano>Carino 116 m|Cassata d'Adda>Andalusio 198 h|Fai della Pagnotta>Pieve di Soglio 174 f|Feltri>Alleghetta 148 m|Gemono>Pianocavallo 196 m|Roma Vecchia>Roma Vecchia 128 f`;
GT.tour=`Barcelonetta>Barcelonetta 19.2 t|Tarragoña>Barcelonetta 165 u|Granolas>Les Angels 192.5 m|Carcasson>Foy 185 h|Lannemazan>Paw 161 f|Paw>Gavarnier 183.5 m|Hagetmoo>Bordough 172 f|Perigoo>Bergerack 183 f|Malamort>Usselle 151.5 h|Aurillette>Le Lionheart 169 m|Vichyssoise>Nevermore 158 f|Manny-Cours>Chalon-sur-Sonne 182 f|Dolly>Belford 202.5 h|Mulehouse>Le Markstone 158 m|Champignon>Plateau de Solaisse 181 m|Evian-les-Pains>Tonon-les-Pains 25.4 i|Chambray>Voyron 177 f|Voyron>Orsay-Merlot 182 m|Gapp>Alpe d'Wheeze 130 m|Le Bourg-d'Wazon>Alpe d'Wheeze 168 m|Parry>Champs-Elysian 91 f`;
GT.vuelta=`Monacle>Monacle 9.4 i|Monacle>Manoska 212 h|Grissini>Font Romero 169 u|Andora la Vieja>Andora la Vieja 107 m|Falsetto>Roquettes 168 h|Alcosebra>Castellano 180 h|Vall d'Alma>Valdelinas 147 m|Puzol>Xeracho 179 f|Villajoyful>Alto de Aitona 184 m|Alcazar>Elche de la Serra 187 h|Cartagenia>Lorcan 153 f|Verra>Calor Alto 169 m|Almunecar>Lojana 190 h|Jaan>Sierra de la Panda 155 m|Palma del Mio>Cordobes 178 h|Cortegano>Palos de la Fronda 189 f|Tres Hermanas>Sevilla Vieja 186 f|El Puerto>Sherez 31.8 i|Velez-Malagueta>Penas Blandas 202 u|La Calahorro>Collado del Algoso 184 m|Granadilla>Granadilla 102 f`;
GT.pn=`Achers>Carrots-sous-Poissy 168 f|Eponine>Montargus 190 f|Cone-sur-Loire>Pouilly-sur-Lure 22.8 t|Bourgeois>Ouchon 192 u|Cormorant>Colombo-le-Vieux 202 h|Barbentine>Aptt 182 h|Nyce>Aurone 141 m|Nyce>Nyce 148 h`;
// Monument sections: terrain, hardness, name (20 parts each).
const F=n=>Array(n).fill(["flat",0,""]);
const RACES=[
{id:"sb",n:"Strada Bianca",s:"Strada",m:"March",wk:6,suit:"s",km:203,fin:"flat",size:7,col:"#d8b878",segs:[...F(3),["grav",.6,"Bagnaccia"],["flat",0,""],["grav",.6,"Raddi"],["flat",0,""],["grav",.8,"San Martini in Grana"],["flat",0,""],["grav",1,"Monte Santa Mario"],["grav",1.1,"Monte Santa Mario"],["flat",0,""],["grav",.7,"Monteaperol"],["flat",0,""],["grav",1,"Colle Pinzimonio"],["flat",0,""],["grav",1.1,"Le Trofie"],["flat",0,""],["flat",0,""],["hill",1.2,"Via Santa Catalina"]]},
{id:"pn",n:"Paris-Niece",s:"P-N",m:"March",wk:1,gt:1,mini:1,size:7,col:"#f2c300"},
{id:"msr",mon:1,n:"Milan-San Romeo",s:"MSR",m:"March",wk:1,suit:"m",km:298,fin:"flat",size:7,col:"#2f9bd6",segs:[...F(9),["hill",.5,"Passo del Turchese"],["desc",0,""],...F(3),["hill",.4,"The Capers"],["flat",0,""],["hill",.8,"Cipresso"],["flat",0,""],["hill",1.05,"Poggione"],["flat",0,"Via Romeo"]]},
{id:"rvv",mon:1,n:"Tour of Flounders",s:"TOF",m:"April",wk:2,suit:"k",km:278,fin:"flat",size:7,col:"#f2c300",segs:[...F(6),["cob",.6,"Lippenhofstraat"],["hill",.7,"Oude Kwaremond"],["flat",0,""],["cob",.7,"Molenburg"],["flat",0,""],["hill",.8,"Berendreef"],["cob",.9,"Oude Kwaremond"],["cob",1,"Koppenburg"],["flat",0,""],["cob",.9,"Taaienburg"],["cob",1.1,"Oude Kwaremond"],["hill",1.1,"Potterberg"],["flat",0,""],["flat",0,"Oudenaarden"]]},
{id:"pr",mon:1,n:"Paris-Rubaix",s:"P-R",m:"April",wk:1,suit:"k",km:258,fin:"flat",size:7,col:"#8a7f73",segs:[...F(6),["cob",.6,"Quatrevilles"],["flat",0,""],["cob",.6,"Haveloo"],["cob",1.1,"Trouée d'Orangeberg"],["flat",0,""],["cob",.7,"Hornblaing"],["flat",0,""],["cob",.8,"Ouchy"],["cob",1.1,"Mons-en-Pebble"],["flat",0,""],["cob",.9,"Camping-en-Pebble"],["cob",1.2,"Carrefour de l'Ombre"],["flat",0,""],["flat",0,"Rubaix velodrome"]]},
{id:"lbl",mon:1,n:"Liège-Bastion-Liège",s:"LBL",m:"April",wk:2,suit:"p",km:259,fin:"flat",size:7,col:"#c8102e",segs:[...F(5),["hill",.5,"Saint-Rock"],["flat",0,""],["hill",.7,"Mont-le-Soir"],["hill",.8,"Côte de Wanna"],["flat",0,""],["hill",.9,"Stockoo"],["hill",.8,"Col du Rosé"],["desc",0,""],["hill",.8,"Denier"],["hill",1.3,"La Redoubt"],["flat",0,""],["hill",.8,"Forgets"],["hill",1.3,"Roche-aux-Falcons"],["desc",0,""],["flat",0,"Liègette"]]},
{id:"giro",n:"Giro d'Italio",s:"Giro",m:"May",wk:2,gt:1,size:8,col:"#ff7fae"},
{id:"tour",n:"Tour de Frantz",s:"Tour",m:"July",wk:5,gt:1,size:8,col:"#ffd21f"},
{id:"vuelta",n:"Vuelta a Espanita",s:"Vuelta",m:"Aug-Sep",wk:4,gt:1,size:8,col:"#e5352b"},
{id:"wc",n:"World Championships",s:"Worlds",m:"September",wk:2,fin:"flat",size:8,col:"#ffffff"},
{id:"lom",mon:1,n:"Il Lombardino",s:"LOM",m:"October",wk:2,suit:"c",km:240,fin:"flat",size:7,col:"#c56a2d",segs:[...F(4),["hill",.8,"Madonna del Ghisello"],["desc",0,""],["climb",.9,"Roncolo"],["desc",0,""],["hill",.8,"Berbere"],["flat",0,""],["climb",1,"Passo della Crocchetta"],["desc",0,""],["climb",1,"Zamba Alta"],["desc",0,""],["flat",0,""],["climb",1.4,"Passo di Gonda"],["climb",1.5,"Passo di Gonda"],["desc",0,""],["hill",1,"Bergamotto Alta"],["flat",0,"Bergamotto"]]}];
const JR={FRA:["Lucas Hugo Théo Maxence Noé Bastien","Marchand Delorme Roussel Fabre Garnier Chevallet"],BEL:["Wout Lander Seppe Jarne Milan Stan","Claes Peeters Wauters De Smedt Goossens Maes"],ITA:["Matteo Lorenzo Pietro Samuele Davide Elia","Ferrari Conti Rinaldi Bassi Moretti Galli"],ESP:["Pablo Álvaro Unai Mikel Hugo Iker","Navarro Etxeberria Ruiz Ortega Lasa Molina"],NED:["Daan Sem Thijs Luuk Bram Jesse","Visser De Boer Mulder Bakker Smit Dekker"],GBR:["Oliver Harry Finley Archie Callum Noah","Whitaker Barnes Hughes Fletcher Reid Marsh"],USA:["Colby Mason Hunter Eli Wyatt Cole","Hendricks Lawson Brooks Sullivan Hayes Porter"],DEN:["Emil Magnus Oskar Villads Frederik Anton","Holm Lauridsen Bech Kjær Winther Dahl"],NOR:["Sander Iver Eirik Henrik Odin Jonas","Haugen Bakke Solberg Lien Moen Strand"],COL:["Santiago Andrés Camilo Julián Mateo Esteban","Quiroga Vargas Moreno Castaño Ríos Suárez"],SLO:["Luka Žan Nejc Tilen Jaka Anže","Kovač Zupan Kos Vidmar Hribar Golob"],AUS:["Lachlan Cooper Jack Angus Riley Darcy","Mitchell Harrington Boyd Walsh Kerr Doyle"],GER:["Jonas Felix Till Moritz Leon Emil","Krüger Brandt Vogel Seidel Lorenz Hartwig"],ERI:["Natnael Yoel Merhawi Awet Filmon Samuel","Tesfay Habte Berhane Kidane Mehari Weldu"]};
// Worlds venues, repeating every five years.
const WC=[
{at:"Sallanchette, France",suit:"c",km:265,note:"The Romancy climb, again and again",segs:[...F(3),["climb",.8,"Côte de Romancy"],["desc",0,""],["climb",.8,"Côte de Romancy"],["flat",0,""],["climb",.9,"Côte de Romancy"],["desc",0,""],["climb",.9,"Côte de Romancy"],["flat",0,""],["climb",1,"Côte de Romancy"],["desc",0,""],["climb",1.1,"Côte de Romancy"],["flat",0,""],["climb",1.2,"Côte de Romancy"],["desc",0,""],["climb",1.45,"Côte de Romancy"],["desc",0,""],["flat",0,"Sallanchette"]]},
{at:"Abu Dabbi",suit:"f",km:260,note:"Flat and fast, one for the sprinters",segs:[...F(9),["hill",.3,""],...F(6),["hill",.35,""],...F(3)]},
{at:"Aarhuus, Denmark",suit:"m",km:262,note:"Wind and short hills",segs:[...F(6),["hill",.5,""],["flat",0,""],["hill",.6,""],["flat",0,""],["hill",.6,""],...F(2),["hill",.7,""],["flat",0,""],["hill",.8,""],["flat",0,""],["hill",.9,""],...F(2)]},
{at:"Brusselle, Belgium",suit:"k",km:264,note:"Cobbles and city hills",segs:[...F(5),["cob",.6,""],["flat",0,""],["hill",.7,""],["cob",.7,""],["flat",0,""],["hill",.8,""],["cob",.8,""],["flat",0,""],["hill",.9,""],["cob",1,""],["flat",0,""],["cob",1,""],["hill",1.1,""],...F(2)]},
{at:"Trentolo, Italy",suit:"c",km:255,note:"High climbs all day",segs:[...F(4),["climb",.8,""],["desc",0,""],["climb",.9,""],["desc",0,""],["flat",0,""],["climb",1,""],["desc",0,""],["climb",1,""],["desc",0,""],["flat",0,""],["climb",1.1,""],["desc",0,""],["climb",1.3,""],["climb",1.35,""],["desc",0,""],["flat",0,"Trentolo"]]}];
const NATS={FRA:["France","#1f4fd0","#e5352b"],BEL:["Belgium","#6fb7e8","#1c1726"],ITA:["Italy","#2f6fd8","#ffffff"],ESP:["Spain","#d8202f","#ffd21f"],NED:["Netherlands","#ff7a1f","#ffffff"],GBR:["Great Britain","#1c2f6b","#e5352b"],USA:["USA","#23408f","#e5352b"],DEN:["Denmark","#d8202f","#ffffff"],NOR:["Norway","#c8202f","#1c2f6b"],COL:["Colombia","#ffd21f","#1f4fd0"],SLO:["Slovenia","#ffffff","#2f9e55"],AUS:["Australia","#1f8a4c","#ffd21f"],GER:["Germany","#f4f4f4","#1c1726"],ERI:["Eritrea","#2f9e55","#e5352b"],SUI:["Switzerland","#e5352b","#ffffff"],AUT:["Austria","#e5352b","#f4f4f4"],POR:["Portugal","#9c1f2f","#2f9e55"],IRL:["Ireland","#2f9e55","#ff7a1f"],POL:["Poland","#f4f4f4","#d8202f"],CZE:["Czechia","#1f4fd0","#e5352b"],ECU:["Ecuador","#ffd21f","#1c2f6b"],NZL:["New Zealand","#1c1726","#ffffff"],CAN:["Canada","#e5352b","#ffffff"],LAT:["Latvia","#8f1f2f","#ffffff"],LUX:["Luxembourg","#6fc8f0","#e5352b"],KAZ:["Kazakhstan","#35b5d8","#ffd21f"],SVK:["Slovakia","#f4f4f4","#1f4fd0"]};
const SHORT={EMD:"Emirados",VZM:"Vizma",RBL:"Red Bill",LDT:"Liddle-Trekk",EGE:"EasyToast",DCA:"Decathlete",XSD:"Astanna",BGL:"Bahrayn",INR:"INEROS",SQS:"Quick-Stop",ALP:"Alpacin",JCO:"Jaycee",UNY:"Uno-Y",NSM:"NSM",MVS:"Moviestar",LTM:"Lottery",CFD:"Cofidas",PNR:"Pinarollo",GPM:"Groupamma",TUT:"Tutor",TEZ:"TotalEnergize",PKL:"Pickle",CRS:"Caha Rural"};
// Sponsor spots. Swap the name, words, colors, link, and code here when a real sponsor signs.
const SPONSORS={
store:{name:"The Feedbag",line:"Fuel and recovery for the whole squad",color:"#1b7f4b",url:"",code:""},
ride:{name:"Zwoosh",line:"Ride your own bike, boost your riders",color:"#5a3bc4",url:"",code:""}};
// Store items: price in millions, fat = share of fatigue removed, boost = rating points for the leader.
const ITEMS={mix:{n:"Recovery Mix",c:.08,fat:.2,x:"Clears about a fifth of one rider's fatigue"},box:{n:"Rest Day Box",c:.35,fat:.08,x:"Takes a little off everyone's fatigue"},gel:{n:"Race Gel",c:.05,boost:.7,x:"A small lift for your leader. Add it on the start sheet"}};
if(typeof module!=="undefined")module.exports={TEAMS,POOL,RES26,GT,RACES,JR,WC,NATS,SHORT,SPONSORS,ITEMS};
